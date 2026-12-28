---
title: How to stop selling the same stock twice
description: Stock reservations with expiry dates in PostgreSQL: why a correct total still double-books a batch, with FEFO allocation, row locks and tested SQL.
lang: en
slug: stock-reservations-expiry-dates
published: 2026-12-28
topic: ERP engineering
summary: Count free stock per batch, not per product. A batch's free units are its quantity minus its active holds. Lock the product row before you read that number, take from the earliest expiry first, and settle each hold exactly once.
service: web
related: postgres-row-level-security-fail-closed
seoTitle: Stock Reservations with Expiry Dates (FEFO) in SQL
---

An order arrives, the system checks stock, and there is enough. A minute later a second order passes the same check. Both checks were correct, and the system has still promised the same jars to two people.

I found this one while reviewing the inventory code of an online food store I work on. The total was right. The mistake was one level down, in the batches.

## The total can be right and the batch wrong

Products with expiry dates are stored in batches. Say a product has 20 units:

| Batch | Quantity | Expires |
|---|---|---|
| 1 | 10 | In 30 days |
| 2 | 10 | In 90 days |

Order A reserves 10. Reserving does not remove anything from the shelf yet, because the customer has not paid. So the system writes a **hold**: 10 units of batch 1.

Order B asks for 10. The product total says 20 minus 10 held, so 10 are free. That is correct. Then the code picks a batch, and this is where it goes wrong: it reads batch 1's quantity, sees 10, and holds the same 10 units again.

Nothing fails at this point. It fails later, when both orders are paid and batch 1 drops to minus 10 while batch 2 sits untouched.

The rule that fixes it: **a batch's free units are its quantity minus its active holds**. Never use the quantity alone.

## The tables

```sql
create table stock_items (sku text primary key);

create table batches (
  id         bigint generated always as identity primary key,
  sku        text not null references stock_items,
  quantity   integer not null check (quantity >= 0),
  expires_on date
);

create table holds (
  id         bigint generated always as identity primary key,
  batch_id   bigint not null references batches,
  order_ref  text not null,
  quantity   integer not null check (quantity > 0),
  status     text not null default 'active'
             check (status in ('active', 'consumed', 'released')),
  expires_at timestamptz
);
```

The check on `quantity` is the safety net. If a bug gets past everything else, the database refuses a negative batch instead of storing it.

## One definition of "sellable"

```sql
create view sellable_batches as
select b.id, b.sku, b.expires_on,
       b.quantity - coalesce((
         select sum(h.quantity) from holds h
         where h.batch_id = b.id and h.status = 'active'
       ), 0)::integer as free
from batches b
where b.expires_on is null or b.expires_on > current_date;
```

Two decisions live here, and only here.

- **Free means minus the holds.** The product page, the reservation and the report all read the same number.
- **A batch stops being sellable on its expiry date, not the day after.** The other choice can be right for your business. What hurts is having both. If reserving accepts today's date and shipping refuses it, the order is accepted and then fails after the customer has paid.

`current_date` follows the session's time zone, so set it to the zone your business works in.

## Reserve: lock first, then read

```sql
create function reserve(p_sku text, p_quantity integer, p_order text)
returns void language plpgsql as $$
declare
  b record;
  remaining integer := p_quantity;
  take integer;
begin
  -- one reservation at a time per product
  perform 1 from stock_items where sku = p_sku for update;

  for b in
    select id, free from sellable_batches
    where sku = p_sku and free > 0
    order by expires_on asc nulls last, id
  loop
    exit when remaining = 0;
    take := least(b.free, remaining);
    insert into holds (batch_id, order_ref, quantity, expires_at)
    values (b.id, p_order, take, now() + interval '30 minutes');
    remaining := remaining - take;
  end loop;

  if remaining > 0 then
    raise exception 'only % of % available', p_quantity - remaining, p_sku;
  end if;
end $$;
```

**The lock comes before the read.** Without it, two orders arriving together both read "5 free" and both take them. `for update` makes the second one wait until the first commits, and then it reads the new number. This relies on PostgreSQL's default isolation level, [read committed](https://www.postgresql.org/docs/current/transaction-iso.html), where each statement sees what was committed before it started.

**Earliest expiry goes first.** This is FEFO: first expired, first out. Batches with no date go last.

**An order can span batches.** If batch 1 has 4 free units and the order needs 6, it gets two holds.

**All or nothing.** If the units run out, the exception rolls back the holds already written.

I ran this on PostgreSQL 17 with 20 orders sent in parallel for 5 units. Five got a unit and fifteen were refused.

The lock is per product, so orders for different products do not wait for each other. If one order holds several products, lock them in a fixed order, such as by SKU. Otherwise two orders can each wait for the other.

## Settle each hold once

When the payment arrives, the units really leave. Payment gateways can send the same notification more than once, so running this twice must change nothing:

```sql
create function consume(p_hold bigint) returns void language plpgsql as $$
declare
  h record;
begin
  update holds set status = 'consumed'
  where id = p_hold and status = 'active'
  returning batch_id, quantity into h;
  if not found then return; end if;  -- already settled

  update batches set quantity = quantity - h.quantity where id = h.batch_id;
end $$;
```

Releasing works the same way: change the status only if it is still `active`, and leave the batch alone, because its quantity never moved.

A job then releases holds whose `expires_at` has passed. Thirty minutes suits an online cart. A sales team that reserves stock for a quote may need days.

## The case people forget: it expires while they pay

A customer reserves the last units of a batch at 11:50 pm and pays at 12:05 am. The batch expired at midnight.

In the code I reviewed, the refusal happened inside the payment notification. It rolled back everything, including the record that the money had arrived, and the gateway would have kept retrying.

Money that has arrived must be recorded whatever happens to the stock. So the order of events became:

1. Record the payment.
2. Try to consume the hold.
3. If the batch has expired, move the hold to another batch with enough free units.
4. If there is none, keep the hold and flag the order for a person.

The short `consume` above leaves out this expiry check. Add it before you use the function for goods that expire.

Step 4 is not a failure of the software. Somebody has to call the customer, and the system's job is to make sure they know.

## What to test

- Two orders that together need more than the first batch holds. This catches the bug at the top of this page.
- Many orders in parallel for the last few units, on a real PostgreSQL. A mock will not show you a race.
- The same payment notification twice.
- A batch that expires today, for reserving and for shipping.
- An order that fails halfway: no holds should remain.

## When you do not need this

If one person sells from one shelf, a quantity column is enough. Holds start to matter when there is a gap between promising and delivering: online payment, sales quotes, or several branches selling the same stock.

If your stock report and your shelf disagree, I would look at this part first. It is the kind of work I do in [custom ERP and CRM systems](/services/custom-erp-crm/).
