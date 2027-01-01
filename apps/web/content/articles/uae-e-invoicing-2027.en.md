---
title: UAE e-invoicing is live: what your ERP must do now
description: UAE e-invoicing became mandatory for large companies on 1 January 2027. Check your date, the fines per invoice, and what a custom ERP needs to handle.
lang: en
slug: uae-e-invoicing-2027
key: uae-e-invoicing
published: 2027-01-01
topic: Business software
summary: Companies with revenue of AED 50 million or more must use the UAE e-invoicing system from 1 January 2027. Smaller ones have until 31 March to appoint a provider and until 1 July to go live. Your ERP needs clean data, a status for every invoice, and retries that never create a second one.
service: web
related: custom-or-ready-made-erp, ai-erp-data-permissions
seoTitle: UAE E-Invoicing 2027: What Your ERP Must Do
---

From today, 1 January 2027, the first group of companies in the UAE must issue invoices through the national e-invoicing system. If your invoices come out of a custom ERP, an online store or a mix of tools, the provider you appoint will solve only part of the problem. The rest is inside your own software.

I read the decisions on the [Ministry of Finance page](https://mof.gov.ae/en/about-us/initiatives/einvoicing/) as they stood today. This is a technical guide, not tax advice.

## Which date is yours?

| Who | Appoint a provider by | Go live by |
|---|---|---|
| Annual revenue of AED 50 million or more | 30 October 2026 | 1 January 2027 |
| Annual revenue below AED 50 million | 31 March 2027 | 1 July 2027 |
| Government entities in scope | 31 March 2027 | 1 October 2027 |

The dates come from the [original announcement](https://mof.gov.ae/en/news/ministry-of-finance-announces-the-issuance-of-two-ministerial-decisions-on-the-scope-of-obligations-and-the-timelines-for-implementing-the-electronic-invoicing-system-2/) and a [later amendment](https://mof.gov.ae/en/news/ministry-of-finance-announces-targeted-amendments-to-einvoicing-system-decisions/), which moved only the large companies' deadline for appointing a provider.

## What does a mistake cost?

[Cabinet Decision 173 of 2026](https://mof.gov.ae/en/news/mof-announces-updated-administrative-penalties-related-to-the-uae-einvoicing-system-to-enhance-clarity-and-support-business-compliance/) replaced the earlier list of fines:

| Violation | Fine | Limit |
|---|---|---|
| Not implementing the system, or not appointing a provider | AED 5,000, then AED 5,000 for each month or part of a month | AED 50,000 in any 12 months |
| Not sending an e-invoice | AED 100 per invoice | AED 5,000 a month |
| Not sending an electronic credit note | AED 100 per credit note | AED 5,000 a month |
| Not telling your provider that your registered tax data changed | AED 250 per day | AED 5,000 a month |

Two rows are easy to miss. Credit notes count on their own, so a return you forgot to send is a violation. And after the tax authority confirms a change to your registered data, you have five business days to tell your provider.

The first row covers companies that receive invoices too, not only those that issue them.

## What is left out?

The [consolidated decision](https://mof.gov.ae/wp-content/uploads/2026/12/Ministerial-Decision-No.-243-of-2025-and-its-amendments-%E2%80%93-Consolidated-version-En.pdf) has the full list. The exclusions most likely to matter to your software are:

- Transactions between members of the same VAT tax group, for 24 months from 1 January 2027.
- Transactions by a natural person who is not a taxable person.
- Financial services that are exempt from VAT or zero-rated.

Don't hard-code these. The list was amended twice in 2026, and one exclusion already has an end date. Keep the rule in a setting with a start and end date.

## A PDF is not an e-invoice

An e-invoice is structured data that software can process without a person reading it. It travels through an accredited service provider, and the other company receives it through theirs. You can still send a PDF for people to read, but it does not meet the requirement.

## Five things your ERP needs

### 1. One record per invoice, whatever its source

List every place that issues an invoice: the ERP, the online store, the point of sale, the spreadsheet a salesperson keeps. Each should feed one list of invoices waiting to be sent. Otherwise nobody can say how many are missing.

### 2. A status you can trust

A "Send" button is not enough. Each invoice should be in exactly one of these states:

| Status | Meaning | Who acts |
|---|---|---|
| Waiting | Saved, not sent yet | The system |
| Sent | The provider has it, no final answer yet | The system asks again |
| Accepted | Done | Nobody |
| Rejected | The data is wrong, and the reason is saved | A named person |

Providers use their own names for these. Map them to yours, so changing provider does not mean rewriting your reports.

### 3. Retries that never create a second invoice

The connection drops after you send and before the answer arrives. Was the invoice received? You don't know. If the system creates a new one to be safe, the customer may now have two.

The fix is to let the database refuse the duplicate. In PostgreSQL:

```sql
CREATE TABLE einvoice_outbox (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source      text NOT NULL,        -- 'erp', 'store', 'pos'
  source_id   text NOT NULL,        -- the document number in that source
  kind        text NOT NULL CHECK (kind IN ('invoice', 'credit_note')),
  status      text NOT NULL DEFAULT 'waiting'
              CHECK (status IN ('waiting', 'sent', 'accepted', 'rejected')),
  reason      text,
  next_try_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source, source_id, kind),
  CHECK (status <> 'rejected' OR reason IS NOT NULL)
);

-- Safe to run twice for the same sale
INSERT INTO einvoice_outbox (source, source_id, kind)
VALUES ('store', 'SO-1042', 'invoice')
ON CONFLICT (source, source_id, kind) DO NOTHING;
```

Send the same reference on every retry, and ask the provider what happens when it sees a reference twice. If the answer is unclear, check the status before you resend.

The last `CHECK` is small but useful: an invoice cannot be marked rejected without a reason.

### 4. Corrections as credit notes

The decision asks for an electronic credit note when a sale is cancelled, its price is reduced, money is returned, or the invoice had an error. So an issued invoice should be locked. If your ERP still has an "Edit invoice" button, replace it with "Issue a credit note" first.

### 5. A daily report of what did not arrive

Invoices that fail do so quietly. Someone should open one short report every day: how many were accepted, rejected and still waiting, and how old the oldest one is.

Age matters because there is a deadline. VAT-registered companies follow the one in the VAT law. For everyone else in scope, the decision gives 14 business days from the transaction. Ask your accountant which applies to you, then set the warning several days earlier.

## If you should have been live today

1. Appoint a provider from the [ministry's list](https://mof.gov.ae/en/about-us/initiatives/einvoicing/einvoicing-accredited-service-providers-asps/) if you have not. The monthly fine covers that failure too.
2. Start with the source that issues the most invoices, not with all of them.
3. Keep a list of every invoice issued outside the system since 1 January, and ask your tax adviser how to handle them.

## If your date is 1 July

Use January to clean customer data: legal name, address and tax number. Use February to talk to two or three providers. Ask each one:

- Is there a test environment, and can I use it before signing?
- Do I connect through an API or by uploading files?
- What happens to my invoices when your service is down?
- How do you handle a customer who is not on the system yet?
- How do I get my data out if I leave?

## Do you need a new system?

Probably not. If your accounting product supports an accredited provider and every invoice comes out of it, turn that on and clean your data. I would not build an invoicing system from scratch for this.

Custom work makes sense when invoices start in a store, warehouse or sales system of your own. Even then, the job is usually a small integration that sits next to what you have. The [ten-case test](/articles/custom-or-ready-made-erp/) helps you decide, and [this page](/services/custom-erp-crm/) explains how I work on ERP systems. You can also [tell me where your invoices come from](/contact/?type=web#brief).
