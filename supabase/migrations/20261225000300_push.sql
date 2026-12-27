begin;
create table public.imdram_push (
 endpoint text primary key check(length(endpoint)<1500),
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 keys jsonb not null check(octet_length(keys::text)<1024),
 last_sent date
);
alter table public.imdram_push enable row level security;
revoke all on public.imdram_push from anon,authenticated,public;
grant select,insert(endpoint,keys),delete on public.imdram_push to authenticated;
create policy own_device on public.imdram_push for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
create index imdram_push_owner on public.imdram_push(owner);
create table kasa_push_access (digest text not null);
alter table kasa_push_access enable row level security;
revoke all on kasa_push_access from anon,authenticated,public;
create or replace function public.imdram_reminders(secret text, action text, device text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; d date := (now() at time zone 'Asia/Yerevan')::date;
begin
 if not exists(select 1 from public.kasa_push_access where digest=encode(sha256(convert_to(secret,'UTF8')),'hex')) then raise exception 'denied'; end if;
 if action='claim' then
 with batch as (
 update public.imdram_push p set last_sent=d
 where p.last_sent is distinct from d and exists(
 select 1 from public.imdram_demo s,
 lateral jsonb_array_elements(case when jsonb_typeof(s.payload->'boxes')='array' then s.payload->'boxes' else '[]'::jsonb end) b
 where s.owner=p.owner and b->>'frequency'='weekly' and b->>'closed_at' is null and b->>'release_at' is null
 and b->>'unlock_date'>d::text and b->>'start_date'<d::text
 and case when pg_input_is_valid(b->>'start_date','date') and b->>'start_date' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (d-(b->>'start_date')::date)%7=0 else false end
 and case when pg_input_is_valid(b->>'balance','int4') and pg_input_is_valid(b->>'target','int4') then (b->>'balance')::int<(b->>'target')::int else false end
 and not exists(select 1 from jsonb_array_elements(case when jsonb_typeof(s.payload->'transactions')='array' then s.payload->'transactions' else '[]'::jsonb end) t where t->>'type'='deposit' and t->>'box_id'=b->>'id' and t->>'date'=d::text)
 ) returning p.endpoint,p.keys)
 select coalesce(jsonb_agg(to_jsonb(batch)),'[]'::jsonb) into result from batch; return result;
 elsif action='remove' then delete from public.imdram_push where endpoint=device;
 elsif action='retry' then update public.imdram_push set last_sent=null where endpoint=device and last_sent=d;
 end if;
 return '[]'::jsonb;
end $$;
revoke all on function public.imdram_reminders(text,text,text) from public,authenticated;
grant execute on function public.imdram_reminders(text,text,text) to anon;
commit;

