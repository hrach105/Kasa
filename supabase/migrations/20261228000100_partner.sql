begin;
alter table im_metrics.products add column enabled boolean not null default true;
create table im_metrics.store_admins(
 uid uuid primary key references auth.users on delete cascade,
 merchant text not null
);
revoke all on im_metrics.store_admins from public,anon,authenticated;

create function public.imdram_store() returns text language sql stable security definer set search_path='' as $$
 select a.merchant from im_metrics.store_admins a join auth.users u on u.id=a.uid
 where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null;
$$;

create function public.imdram_manage(action text, shop text, address text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 if not public.imdram_is_owner() then raise exception 'Forbidden' using errcode='42501'; end if;
 if action='grant' then
  if not exists(select from im_metrics.products where merchant=shop) then raise exception 'Unknown store'; end if;
  select id into strict target from auth.users where lower(email)=lower(trim(address))
   and email_confirmed_at is not null and deleted_at is null;
  if exists(select from im_metrics.owners where uid=target) then raise exception 'Owner'; end if;
  insert into im_metrics.store_admins values(target,shop);
 elsif action='revoke' then
  delete from im_metrics.store_admins where merchant=shop and uid=address::uuid;
 elsif action is distinct from 'list' then raise exception 'Invalid action';
 end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.uid,'email',u.email,'shop',a.merchant) order by a.merchant,u.email)
 from im_metrics.store_admins a join auth.users u on u.id=a.uid),'[]'::jsonb);
end $$;

create function public.imdram_set_product(product text, available boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 update im_metrics.products set enabled=available where sku=product and merchant=public.imdram_store();
 if not found then raise exception 'Forbidden' using errcode='42501'; end if;
end $$;
create function public.imdram_available(product text) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from im_metrics.products where sku=product and enabled);
$$;

create function public.imdram_partner_report() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; shop text:=public.imdram_store();
begin
 if shop is null then raise exception 'Forbidden' using errcode='42501'; end if;
 with goals as (
 select s.owner,p.merchant,p.sku,b->>'closed_reason' reason,
 (b->>'closed_at' is null and b->>'unlock_date'>(now() at time zone 'Asia/Yerevan')::date::text
 and b->>'release_at' is null and case when pg_input_is_valid(b->>'balance','int4') and pg_input_is_valid(b->>'target','int4') then (b->>'balance')::int between 1 and (b->>'target')::bigint-1 else false end) active,
 (b->>'closed_at' is null and b->>'target'=b->>'balance') funded
 from public.imdram_demo s cross join lateral jsonb_array_elements(case when jsonb_typeof(s.payload->'boxes')='array' then s.payload->'boxes' else '[]'::jsonb end) b
 join im_metrics.products p on p.sku=b->>'sku' and p.merchant=shop
 ), levels as (
 select merchant,sku,title from im_metrics.products where merchant=shop union all select shop,null,null
 ), stats as (
 select l.merchant,l.sku,l.title,count(distinct g.owner) people,count(g.owner) goals,
 count(distinct g.owner) filter(where active) active,count(*) filter(where funded) funded,
 count(*) filter(where reason='purchase') purchases,count(*) filter(where reason='early_close') abandoned
 from levels l left join goals g on (l.merchant is null or l.merchant=g.merchant) and (l.sku is null or l.sku=g.sku)
 group by l.merchant,l.sku,l.title
 )
 select jsonb_build_object('merchant',shop,
 'rows',jsonb_agg(to_jsonb(s)||jsonb_build_object(
 'enabled',(select enabled from im_metrics.products where sku=s.sku), 'clicks',(select coalesce(sum(d.clicks),0) from im_metrics.daily d join im_metrics.products p using(sku) where (s.merchant is null or p.merchant=s.merchant) and (s.sku is null or p.sku=s.sku)),
 'signups',(select count(*) from im_metrics.referrals r join auth.users u on u.id=r.uid join im_metrics.products p using(sku) where u.email_confirmed_at is not null and (s.merchant is null or p.merchant=s.merchant) and (s.sku is null or p.sku=s.sku))
 ))) into result from stats s;
 return result;
end $$;
revoke all on function public.imdram_store() from public,anon,authenticated;
grant execute on function public.imdram_store() to authenticated;
revoke all on function public.imdram_manage(text,text,text) from public,anon,authenticated;
grant execute on function public.imdram_manage(text,text,text) to authenticated;
revoke all on function public.imdram_set_product(text,boolean) from public,anon,authenticated;
grant execute on function public.imdram_set_product(text,boolean) to authenticated;
revoke all on function public.imdram_available(text) from public,anon,authenticated;
grant execute on function public.imdram_available(text) to authenticated;
revoke all on function public.imdram_partner_report() from public,anon,authenticated;
grant execute on function public.imdram_partner_report() to authenticated;
commit;
