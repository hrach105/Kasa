begin;
create table public.imdram_demo (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision integer not null default 1,
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<1500000)
);
alter table public.imdram_demo enable row level security;
revoke all on public.imdram_demo from anon, authenticated, public;
grant select,insert,update on public.imdram_demo to authenticated;
create policy own_data on public.imdram_demo for all to authenticated
 using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
commit;
