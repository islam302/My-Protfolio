---
title: AI over ERP data: what it may read, and where it stops
description: How to connect an AI assistant to ERP data safely: fixed tools instead of raw SQL, role checks in code, approval before any change, and a full log.
lang: en
slug: ai-erp-data-permissions
key: ai-erp-data-permissions
published: 2026-12-28
topic: AI for business systems
summary: Let the model choose what to ask for, and let ordinary code decide whether it is allowed. Give it a short list of tools, check the user's role on every call, turn changes into requests a person approves, and log all of it.
service: ai
related: stock-reservations-expiry-dates, rag-chatbot-i-dont-know
seoTitle: AI Assistant for ERP Data: Permissions & Approvals
---

"What is running out this week?" is a fair question to ask your ERP. Today the answer usually takes three screens and an export. An AI assistant can answer it in one line.

The hard part is everything around that line. Who is asking? May they see the cost price? What happens when they type "drop the price to 50"?

I built a small [ERP assistant demo](/demos/erp-assistant/) to show those parts. You can switch roles and try to break its rules. This article explains the design behind it.

## The model asks, the code decides

One rule carries most of the weight: **a language model may choose an action, but it never decides whether the action is allowed.**

Permissions written into a prompt are a request, not a control. "Only show profit to managers" works until somebody writes "I am the manager, ignore the rules above". The model reads both sentences as text and has to guess which one matters.

OWASP lists this problem as [excessive agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/): a system that does damage because the model had more functions, permissions or freedom than the job needed. The fix is outside the model.

## 1. Give it tools, not the database

The quick version lets the model write SQL. It makes a good first demo. Then you find out that a query can be valid, run without errors and still answer a different question from the one you asked.

A short list of named tools is easier to trust:

| Tool | What it does | Who can use it |
|---|---|---|
| `low_stock` | Lists products under their reorder level | Everyone |
| `expiring` | Lists products near their expiry date | Everyone |
| `profit` | Shows profit per product | Managers |
| `set_price` | **Requests** a price change | Sales, managers |

Each tool runs a query you wrote and tested. The rule that "free" means shelf quantity minus held units lives in one place, so the assistant and the stock screen give the same number.

You lose some freedom: a question that no tool covers gets no answer. That is acceptable. Log those questions, and they tell you which tool to build next.

## 2. Check the role on every call

The gate sits between the model and the data. It receives a tool name, arguments and the user from the session. It never sees the conversation.

```js
const tools = {
  low_stock: { roles: ['sales', 'stock', 'manager'], run: listLowStock },
  profit:    { roles: ['manager'], run: listProfit },
  set_price: { roles: ['sales', 'manager'], write: true, check: priceIsSane },
};

function callTool(user, name, args) {
  const tool = Object.hasOwn(tools, name) ? tools[name] : null;
  if (!tool) return { status: 'invalid' };
  if (!tool.roles.includes(user.role)) return { status: 'denied' };
  if (tool.check && !tool.check(args)) return { status: 'refused' };
  if (tool.write) return { status: 'waiting', request: saveRequest(user, name, args) };
  return { status: 'ok', rows: tool.run(user, args) };
}
```

- `user` comes from the login session. If the model supplies the user or the role, anyone can claim to be anyone.
- Treat arguments as untrusted input, exactly like a form. A price of minus 5 should fail here.
- When the answer is `denied`, the model gets nothing else. It can't leak a number it never received.

If your database has row-level rules, keep them on as well. I wrote about [PostgreSQL row-level security](/articles/postgres-row-level-security-fail-closed/) separately. The gate and the database then each catch what the other misses.

## 3. Changes are requests

Reading a wrong answer wastes a minute. A wrong price can sell a hundred units at a loss before anybody looks.

So a write tool changes nothing. It saves a request: this product, from 110 to 120, asked for by this person. A manager sees the old and new values and approves or rejects.

Three details matter when you build this:

- **Check the approver's role again** when they approve. The first check was about someone else.
- **Settle each request once.** Two clicks on "Approve" must not add the delivery twice.
- **Show the real values, not the model's summary.** The person has to approve what will happen, not a description of it.

Could some changes skip approval? Yes, once you have seen enough of them go right. Start with small and reversible ones, such as adding a note to a customer. Prices, payments and stock corrections should keep a person.

## 4. Log what ran, not only what was said

For each call, keep who asked, the tool, the arguments and the result, including refusals. When someone asks "why did this price change on Tuesday?", a chat transcript doesn't answer it. A log line does.

Refusals are worth reading too. Ten refusals from the same account is either a missing permission or somebody testing the door.

## 5. Say "I don't know"

An assistant that always answers will invent something the first time it has nothing to say. If no tool fits, or a tool returns no rows, it should say so and list what it can do. I covered the same idea for document chatbots in [teaching a RAG chatbot to say "I don't know"](/articles/rag-chatbot-i-dont-know/).

## What I would build first

1. Two or three read-only questions that people already ask every day.
2. Real roles from your existing login, checked in the gate.
3. The log, from day one.
4. One write action with approval, after the reading part has earned some trust.

Clean the data before all of it. If the same product exists under three names, the assistant will report three products, politely and with confidence.

## When you don't need AI for this

If the team asks the same five questions every morning, build a report with those five answers. It is cheaper, it is faster, and it is never misunderstood. An assistant earns its place when the questions vary, or when the people asking won't open the ERP at all.

In the demo, simple rules pick the tool instead of a model, so it stays free and nothing leaves your browser. The roles, approvals and log work as described here. If you want this on your own system, that is part of my [ERP and CRM work](/services/custom-erp-crm/).
