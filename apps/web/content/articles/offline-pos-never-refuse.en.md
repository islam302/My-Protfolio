---
title: An offline point of sale should never refuse a sale
description: How to build an offline POS that syncs safely: a browser outbox, receipt numbers without gaps, sales posted exactly once, and a review queue.
lang: en
slug: offline-pos-never-refuse
published: 2027-01-03
topic: ERP engineering
summary: When a till reconnects, the sale has already happened, so the server may not reject it. Save each sale on the till with its own ID, accept that ID once, and send anything that cannot be posted to a person instead of back to the cashier.
service: web
related: stock-reservations-expiry-dates, postgres-row-level-security-fail-closed
seoTitle: Offline POS Sync That Never Loses or Repeats a Sale
---

The internet drops at a pharmacy till. The cashier keeps selling, and an hour later the connection returns with forty sales waiting. One of them sold two boxes of something the server says is out of stock.

A normal API would answer with an error. Here that answer is useless. The customer paid and left with the boxes.

I am building an ERP for pharmacy chains, still in development, with a till that works offline. This is the rule I would start any offline till from: **the server can question a sale, but it cannot refuse it.**

## An order is a request, a till sale is a fact

| | Online order | Offline till sale |
|---|---|---|
| When the server hears of it | Before the goods leave | After the goods have left |
| Not enough stock | Refuse it | Record it and tell a manager |
| Wrong price | Refuse it | Record it and tell a manager |
| Sent twice | Must count once | Must count once |

If the server refuses an offline sale, the stock is wrong, the cash drawer does not match, and nobody knows why. If it accepts the sale and flags it, a person can see what happened and fix it.

## On the till: save first, print second

The till keeps an **outbox**: sales saved in the browser's IndexedDB and waiting to be sent. Every sale goes through it, even when the connection is fine. One path is easier to trust than two.

```js
export function openTill() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('till', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('counters');
      request.result.createObjectStore('outbox', { keyPath: ['tillId', 'receiptNo'] });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function saveSale(db, tillId, lines) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['counters', 'outbox'], 'readwrite', { durability: 'strict' });
    const counters = tx.objectStore('counters');
    let sale;
    counters.get(tillId).onsuccess = (event) => {
      const receiptNo = (event.target.result ?? 0) + 1;
      sale = { saleId: crypto.randomUUID(), tillId, receiptNo, soldAt: new Date().toISOString(), lines };
      counters.put(receiptNo, tillId);
      tx.objectStore('outbox').add(sale);
    };
    tx.oncomplete = () => resolve(sale);
    tx.onabort = () => reject(tx.error);
  });
}
```

Print the receipt after `saveSale` resolves, not before. A printed receipt with no saved sale is the one failure nobody can repair later.

**The number and the sale share one transaction.** If saving fails, the counter does not move, so there is no gap. Two tabs on the same till cannot take the same number either, because the browser runs their write transactions one after the other.

**Each till has its own series.** `T1-000041` and `T2-000041` are different receipts. A shared series would need the server for every number, which is the thing you do not have.

**`durability: 'strict'`** asks the browser to report success only after the data is [written to storage](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/durability). A till can lose power at any moment, so the small delay is worth it.

## Sending: only an answer removes a sale

```js
export async function flush(db, send) {
  const sales = await new Promise((resolve, reject) => {
    const request = db.transaction('outbox').objectStore('outbox').getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  for (const sale of sales) {
    const response = await send(sale).catch(() => null);
    if (!response?.ok) return; // keep it, try again later
    await new Promise((resolve, reject) => {
      const tx = db.transaction('outbox', 'readwrite');
      tx.objectStore('outbox').delete([sale.tillId, sale.receiptNo]);
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
  }
}
```

Run it on a timer and after each sale. Do not wait for `navigator.onLine`: MDN calls it [inherently unreliable](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine), because being connected to a router is not the same as reaching your server. Use it for the little "offline" label, not for decisions.

There is one case to design for. The server saves the sale, then the connection drops before the answer arrives. The till has to send it again, so the server has to recognise it.

## On the server: accept once, then try to post

These tables extend the `stock_items` and `batches` tables from [the article on stock reservations](/articles/stock-reservations-expiry-dates/).

```sql
create table till_sales (
  sale_id     uuid primary key,
  till_id     text not null,
  receipt_no  integer not null,
  sold_at     timestamptz not null,
  lines       jsonb not null,
  status      text not null default 'received'
              check (status in ('received', 'posted', 'needs_review')),
  reason      text,
  received_at timestamptz not null default now()
);
```

Posting takes the goods out of stock, earliest expiry first. If it cannot, it raises an error:

```sql
create function post_sale(p_sale uuid) returns void language plpgsql as $$
declare
  s till_sales;
  line record;
  b record;
  remaining integer;
  take integer;
begin
  select * into strict s from till_sales where sale_id = p_sale;

  for line in
    select x.sku, sum(x.quantity)::integer as quantity, min(x.quantity) as smallest
    from jsonb_to_recordset(s.lines) as x(sku text, quantity integer)
    group by x.sku order by x.sku
  loop
    if line.smallest is null or line.smallest <= 0 then
      raise exception 'bad quantity for %', line.sku;
    end if;
    perform 1 from stock_items where sku = line.sku for update;
    remaining := line.quantity;

    for b in
      select id, quantity from batches
      where sku = line.sku and quantity > 0
        and (expires_on is null or expires_on > s.sold_at::date)
      order by expires_on asc nulls last, id
    loop
      exit when remaining = 0;
      take := least(b.quantity, remaining);
      update batches set quantity = quantity - take where id = b.id;
      remaining := remaining - take;
    end loop;

    if remaining > 0 then
      raise exception '% short by %', line.sku, remaining;
    end if;
  end loop;
end $$;
```

And this is the function the API calls:

```sql
create function receive_sale(p jsonb) returns text language plpgsql as $$
declare
  id uuid := (p->>'saleId')::uuid;
  result text;
begin
  insert into till_sales (sale_id, till_id, receipt_no, sold_at, lines)
  values (id, p->>'tillId', (p->>'receiptNo')::integer,
          (p->>'soldAt')::timestamptz, p->'lines')
  on conflict (sale_id) do nothing;

  if not found then  -- a repeat: give the same answer as the first time
    select status into result from till_sales where sale_id = id;
    return result;
  end if;

  begin
    perform post_sale(id);
    update till_sales set status = 'posted' where sale_id = id;
    return 'posted';
  exception when raise_exception or data_exception then
    update till_sales set status = 'needs_review', reason = sqlerrm where sale_id = id;
    return 'needs_review';
  end;
end $$;
```

Four details carry the design.

**The ID is made on the till.** The same sale has the same `saleId` however many times it is sent. The insert decides who was first, and a repeat changes nothing.

**A failed post leaves no half-work.** When PL/pgSQL catches an error, [everything done inside that block is rolled back](https://www.postgresql.org/docs/current/plpgsql-control-structures.html#PLPGSQL-ERROR-TRAPPING). If the second product is short, the first one goes back too. The row in `till_sales` was written before the block, so it stays.

**Only business problems go to review.** The block catches the errors `post_sale` raises and badly formed values. A deadlock or a full disk is not caught, so the till gets a server error, keeps the sale and tries again.

**Expiry is judged on the day of the sale.** A box sold on the 30th and synced on the 1st was in date when it was sold. `sold_at` comes from the till's clock, though, so compare it with `received_at` and flag a till whose clock is far off.

The API returns 200 for both `posted` and `needs_review`. Both mean "I have it, you can delete your copy".

If you also use the holds from the other article, take the goods from units that are not held first. When only held units are left, that is a case for review as well: someone else was promised those boxes.

## The review queue is part of the product

A queue that nobody opens is a slower way to lose sales. Each entry should show the receipt, the reason in plain words, and the choices that make sense: receive missing stock, correct a batch, or post after a recount. After the fix, the same `post_sale` runs again and the sale becomes `posted`.

The missing receipts matter as much as the flagged ones. Every till counts from 1 without gaps, so a hole means a sale has not arrived:

```sql
select t.till_id, n as missing_receipt
from (select till_id, max(receipt_no) as last from till_sales group by till_id) t
cross join generate_series(1, t.last) n
where not exists (
  select 1 from till_sales s where s.till_id = t.till_id and s.receipt_no = n
);
```

It cannot see sales after the last one that arrived, so also show when each till last synced. Two sales with the same till and number are a warning too: usually a browser that was reset and started counting from 1 again.

## What to decide before you write code

- **Selling on credit.** Two offline tills can each approve the same customer's last 500. In our design each till gets a share of the limit, so together they stay inside it.
- **Prices.** The till sells at the last price it downloaded. Save that price in the sale and do not recalculate it on the server.
- **Browser storage.** It is [best-effort by default](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Ask for persistent storage with `navigator.storage.persist()`, and warn before anyone clears the browser while sales are waiting.
- **Customer data.** A till is a computer on a counter. Keep only what it needs to sell.
- **Tax receipts.** Rules for receipts issued offline differ by country. Read yours before you choose the numbering.

## What I tested

I ran the code on this page on PostgreSQL 17 and in Chromium:

- The same sale sent 20 times in parallel: stock moved once.
- A two-product sale where the second product is short: marked for review, and the first product's stock was untouched.
- The answer lost after the server had saved the sale: the till sent it again, and it counted once.
- Two tabs making 40 sales at the same time: receipts 1 to 40, none missing and none repeated.
- A batch that expired between the sale and the sync: posted normally.

## When you do not need this

If the connection drops twice a year, a paper pad and ten minutes of typing are cheaper. If you run one shop with one till, a local program may be simpler than a web system that syncs. An offline mode earns its cost when there are several branches, one shared stock, and a queue of customers who will not wait for the router.

If you are planning a till like this, or have one that loses sales when it reconnects, see [how I build custom ERP and CRM systems](/services/custom-erp-crm/).

There is also [a shorter version for shop owners, in Arabic](/ar/articles/offline-pos/).
