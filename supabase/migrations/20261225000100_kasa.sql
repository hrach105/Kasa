-- KASA demo. Server-only PostgreSQL storage, separate from the public API.
begin;
create schema if not exists kasa;
revoke all on schema kasa from public, anon, authenticated;
create table kasa.accounts (
 id bigint generated always as identity primary key,
 name text not null,
 phone text unique not null,
 salt text not null,
 hash bytea not null,
 demo_date date
);
create table kasa.boxes (
 id bigint generated always as identity primary key,
 account_id bigint not null references kasa.accounts,
 name text not null, category text not null,
 target integer not null check(target between 1 and 100000000),
 balance integer not null default 0 check(balance between 0 and target),
 term integer not null check(term in (1,3,6,12)),
 frequency text not null check(frequency in ('daily','weekly')),
 start_date date not null, unlock_date date not null,
 closed_at date, closed_reason text, sku text,
 unique(account_id,id)
);
create table kasa.transactions (
 id bigint generated always as identity primary key,
 account_id bigint not null,
 box_id bigint not null,
 foreign key(account_id,box_id) references kasa.boxes(account_id,id),
 type text not null check(type in ('deposit','withdrawal','early_close','purchase')),
 amount integer not null check(amount>0),
 date date not null
);
create index transactions_by_box on kasa.transactions(account_id,box_id);
alter table kasa.accounts enable row level security;
alter table kasa.boxes enable row level security;
alter table kasa.transactions enable row level security;
revoke all on all tables in schema kasa from public, anon, authenticated;
commit;
