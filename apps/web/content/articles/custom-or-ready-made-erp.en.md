---
title: Custom or off-the-shelf ERP? Test it with ten cases from your own work
description: Choose between a custom and an off-the-shelf ERP with ten real cases from last month, a simple score, and the hidden costs on both sides.
lang: en
slug: custom-or-ready-made-erp
key: custom-or-ready-made-erp
published: 2026-12-30
topic: Business software
summary: Start with off-the-shelf software and run ten real cases from your own work through it. If most of them pass, buy it. If it fails on the cases that make you money, build only that part and keep the accounting in the product.
service: web
projects: alreef
related: uae-e-invoicing-2027, stock-reservations-expiry-dates, ai-erp-data-permissions
seoTitle: Custom or Off-the-Shelf ERP? A Ten-Case Test
---

I build custom systems, so you might expect me to recommend one. For most small companies I would not. A good product already exists for accounting, payroll and simple stock, and paying to rebuild it is a waste.

"Which is better?" has no answer. A more useful question is **what would break in your work if you bought the product?** You can find that out in about two days, before paying anyone.

## The short comparison

| | Off-the-shelf | Custom |
|---|---|---|
| When you can start | Sooner, the product exists | After a first version is built |
| How you pay | A subscription, often per user | A build cost, then upkeep and hosting |
| Who adapts | You adapt to the software | The software adapts to you |
| Tax and legal changes | The vendor updates them, if it supports your country | You pay for each update |
| Leaving | You move your data | You need a developer who understands the code |

The fourth row is reason enough to buy your invoicing. Saudi Arabia, Egypt and [the UAE](/articles/uae-e-invoicing-2027/) are all changing their e-invoicing rules in stages. A vendor spreads that work across all its customers. You would carry it alone.

## The ten-case test

A sales demo shows what the product does well, using tidy data and a perfect customer. Ask it to do your work instead.

### 1. Write the cases

Go through last month and pick ten things that really happened:

- Four ordinary cases that repeat every day.
- Four awkward ones: a partial return, a customer who paid half, a delivery that arrived short.
- Two that earn you money, or that customers choose you for.

Give each one three lines: what happened, who did what, and which number should be right at the end.

For example: "A customer bought 12 boxes and returned 3 a week later. One was damaged. Stock goes up by 2, not 3. The customer is credited for all 3."

### 2. Watch them run

Send the cases to the vendor a day ahead. On the call, ask them to do each one in the product while you watch. "Yes, that's possible" is not a pass.

### 3. Score each case

| Score | Meaning |
|---|---|
| **2** | Works as it is, or with a setting |
| **1** | Works with a trick: a side spreadsheet, or a field used for something else |
| **0** | Does not work, or "we can customise that" |

Be careful with the ones. A trick that takes the salesperson a minute is something your staff will repeat every day, until the day someone forgets.

### 4. Read the result

Treat these limits as a rule of thumb:

- **16 or more, with a 2 on both money cases:** buy it and build nothing.
- **Ordinary cases pass, money cases fail:** buy it for what it does well, and build only the missing part.
- **Ordinary cases fail too:** try another product, ideally one made for your industry. If that fails as well, a custom system is worth pricing.

## Hidden costs of buying

**The cheapest plan may not be your plan.** On [Odoo's pricing page](https://www.odoo.com/pricing), for example, custom development and the external API belong to the Custom plan, not Standard. Price the plan that has what you need, then multiply by users and by three years.

**Customisation comes back at every upgrade.** The Business Development Bank of Canada [warns](https://www.bdc.ca/en/articles-tools/technology/invest-technology/custom-vs-off-the-shelf-erp-systems) that changes to a heavily customised product usually have to be redone with each upgrade. It also says most small and medium-sized businesses are better off with an off-the-shelf system.

**Your data still needs cleaning.** Duplicate customers and items are your job either way.

## Hidden costs of building

- **Upkeep never ends.** Hosting, backups and security updates cost money every month, even when you ask for no changes.
- **You depend on a person.** If the developer disappears, who continues? Have the code in an account you own from day one.
- **There is work you won't see.** Permissions, history and reports come with a product. In a custom system, someone has to build them.

Ask any developer about these three before you ask for a price. Ask me too.

## The third option: a product plus one custom part

Many companies are best served by both:

- Accounting, payroll and tax invoices stay in a product.
- The part that makes you different becomes a small custom system.
- An integration moves each invoice or stock movement across once, with no retyping.

Here is a rule I think was worth building. In [Alreef](/work/alreef/), an online store, an order [reserves units from the batch that expires first](/articles/stock-reservations-expiry-dates/), so the same item is not sold twice. Getting that wrong means spoiled goods or an angry customer. A general ledger would not have been worth building.

Check one thing before you choose this route: does the plan you will pay for include an API? Without one, your staff will be copying data by hand.

## What about AI?

Don't let it decide the purchase. An assistant that answers "what runs out this week?" helps only if the stock numbers are right to begin with. Ask the vendor whether the assistant respects the permissions of the person asking, and whether it can change data without approval. My [ERP assistant demo](/demos/erp-assistant/) shows how I think it should behave in both situations.

## When to wait

If your process changes every week, or only one person uses the spreadsheet, do neither. Keep the spreadsheet until the steps settle. The ten cases will be easy to write by then.

## Start today

Write the ten cases. It takes about an hour, and the list is useful even if we never speak. If a product fails on the ones that matter, [send them to me](/contact/?type=web#brief) and I will tell you whether the gap is worth building. You can also read [how I build custom ERP and CRM systems](/services/custom-erp-crm/).
