---
title: PostgreSQL row-level security that fails closed
description: How to isolate SaaS tenants with PostgreSQL row-level security so a forgotten tenant raises an error instead of leaking rows, with SQL and tests.
lang: en
slug: postgres-row-level-security-fail-closed
published: 2026-12-27
topic: SaaS engineering
summary: Run tenant queries as a role that cannot bypass security, set the tenant for one transaction only, and let a missing tenant raise an error. Then test the database catalogue, so a new table cannot skip the rules.
service: web
related: rag-chatbot-i-dont-know
seoTitle: PostgreSQL Row-Level Security for Multi-Tenant SaaS
---

In a multi-tenant app that shares tables, one missing `where tenant_id = ?` shows a customer someone else's data. Code review catches most of these. Row-level security (RLS) is for the one it misses.

Turning RLS on takes one line. Making it hold when somebody forgets something takes a few more decisions. These are the ones I made for Saydaliatak, a pharmacy management system for chains that is still in development, where every pharmacy group is a tenant in the same database.

## The goal: a mistake should be loud

There are three things a query can do when nobody told the database which tenant is asking:

| Behaviour | What you see | Verdict |
|---|---|---|
| Return every tenant's rows | A data leak | Unacceptable |
| Return no rows | An empty screen, and a confused bug report | Safe but quiet |
| Raise an error | A failed request with a stack trace | Safe and loud |

I wanted the third. An empty list looks like "no invoices yet", and that can survive testing for weeks.

## 1. Use a role that cannot bypass the rules

Superusers and roles with `BYPASSRLS` ignore policies, and so does a table's owner by default. If the app connects as the user that ran the migrations, your policies may be doing nothing.

So tenant work runs as a separate role that owns nothing:

```sql
create role app_tenant nologin nosuperuser nobypassrls;
grant app_tenant to api_login;
```

`api_login` is whatever role your server connects with. It switches to `app_tenant` before touching tenant data.

## 2. Let a missing tenant raise an error

```sql
create function current_tenant_id() returns uuid
language sql stable
as $$ select current_setting('app.tenant_id')::uuid $$;
```

Many examples call `current_setting('app.tenant_id', true)`. That second argument means "return null if it is not set". The policy then compares `tenant_id = null`, which is never true, and you get the quiet empty list.

Without it, PostgreSQL raises an error when the setting has never been set. There is one more case. On a pooled connection that used the setting in an earlier transaction, the value comes back as an empty string rather than an error. The cast to `uuid` covers that, because an empty string is not a valid uuid.

## 3. Apply the policy the same way every time

```sql
create function enable_tenant_isolation(t regclass) returns void
language plpgsql as $$
begin
  execute format('alter table %s enable row level security', t);
  execute format('alter table %s force row level security', t);
  execute format(
    'create policy tenant_isolation on %s
       using (tenant_id = current_tenant_id())
       with check (tenant_id = current_tenant_id())', t);
  execute format('grant select, insert, update, delete on %s to app_tenant', t);
end $$;
```

- `force` makes the policy apply to the table's owner too.
- `using` filters the rows you can see. `with check` stops you from writing a row for another tenant.
- One function means a new table gets the whole set or nothing.

## 4. Put the tenant in every key

This part is easy to miss. [PostgreSQL's documentation](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) says foreign key checks always bypass row security. With a plain foreign key on `customer_id`, tenant A can save an invoice that points at tenant B's customer, and the database will accept it.

Composite keys close that gap:

```sql
create table customers (
  tenant_id uuid not null,
  id        uuid not null,
  name      text not null,
  primary key (tenant_id, id)
);

create table invoices (
  tenant_id   uuid not null,
  id          uuid not null,
  customer_id uuid not null,
  primary key (tenant_id, id),
  foreign key (tenant_id, customer_id) references customers (tenant_id, id)
);

select enable_tenant_isolation('customers');
select enable_tenant_isolation('invoices');
```

There is a bonus: the primary key index already starts with `tenant_id`, which is the filter every query now carries.

## 5. Set the tenant for one transaction only

A pooled connection serves one tenant now and another a moment later. A setting that outlives the request is a leak waiting to happen. Both the role and the tenant are therefore local to the transaction:

```ts
async function withTenant<T>(
  tenantId: string,
  work: (db: PoolClient) => Promise<T>,
): Promise<T> {
  const db = await pool.connect();
  try {
    await db.query('begin');
    await db.query('set local role app_tenant');
    await db.query("select set_config('app.tenant_id', $1, true)", [tenantId]);
    const result = await work(db);
    await db.query('commit');
    return result;
  } catch (err) {
    await db.query('rollback');
    throw err;
  } finally {
    db.release();
  }
}
```

The `true` in `set_config` means "until the end of this transaction". The function form also accepts a parameter, which `set local` does not, so the tenant id is never pasted into SQL.

The tenant id must come from the verified session. If it comes from a header or a request body, RLS will faithfully protect whichever tenant the attacker asked for.

## 6. Test the catalogue, not just the queries

A test that checks `invoices` says nothing about the table someone adds next month. PostgreSQL knows about all of them, so ask it:

```sql
select c.relname as unprotected_table
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind in ('r', 'p')
  and c.relname <> all (array['tenants', 'schema_migrations'])
  and (
    not c.relrowsecurity
    or not c.relforcerowsecurity
    or not exists (
      select 1 from pg_policies p
      where p.schemaname = n.nspname
        and p.tablename = c.relname
        and p.policyname = 'tenant_isolation'
    )
  );
```

The test fails if this returns a row. A table that really is global has to be added to the list by hand, so leaving one out becomes a decision someone can review.

The same idea covers foreign keys that forgot the tenant:

```sql
select f.conrelid::regclass as table_name, f.conname
from pg_constraint f
where f.contype = 'f'
  and not exists (
    select 1 from pg_attribute a
    where a.attrelid = f.conrelid
      and a.attnum = any (f.conkey)
      and a.attname = 'tenant_id'
  );
```

Keys that point at a global table, such as `tenants`, belong on an allow list like the one above.

Then add the plain tests: two tenants with data, one reads and sees only its own rows, one tries to write into the other and is refused, and a query with no tenant fails.

## What RLS does not do

- **It is not authorisation.** It separates tenants. Whether a cashier may see profit margins is still your application's job.
- **It does not cover other stores.** Caches, search indexes, file storage and background jobs need the tenant too.
- **Views need care.** A view normally runs with its owner's rights. Since PostgreSQL 15 you can create it with `security_invoker = true`, so the caller's policies apply.
- **It is not the only good design.** One schema per tenant is a reasonable choice as well. [Etqan Tutor](/work/etqan-tutor/), built by our team at ETQAN, gives each academy its own schema.

## The short version

Use a role that cannot bypass, an error when the tenant is missing, forced policies, the tenant in every key, settings that end with the transaction, and a test that reads the catalogue. Each one covers a mistake that the others let through.

If you are planning a multi-tenant product, or have one with `where tenant_id` scattered through the code, [this is work I do](/services/).
