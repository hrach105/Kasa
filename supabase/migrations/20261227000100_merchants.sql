begin;
create schema if not exists im_metrics;
revoke all on schema im_metrics from public,anon,authenticated;
create table im_metrics.owners(uid uuid primary key references auth.users on delete cascade);
create table im_metrics.products(sku text primary key,merchant text not null,title text not null);
insert into im_metrics.products values ('iris','Mobi','Iris Pro 256 GB'),('nova','Mobi','Nova 128 GB'),('luna','Mobi','Luna Plus 256 GB');
create table im_metrics.daily(day date,sku text references im_metrics.products, clicks bigint default 0, primary key(day,sku));
create table im_metrics.referrals(uid uuid primary key references auth.users on delete cascade,sku text references im_metrics.products);
create function im_metrics.attribution() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into im_metrics.referrals select new.id,sku from im_metrics.products where sku=new.raw_user_meta_data->>'imdram_origin' on conflict do nothing;
 return new;
end $$;
create trigger imdram_signup after insert on auth.users for each row execute function im_metrics.attribution();
create function public.imdram_open(product text) returns void language sql security definer set search_path='' as $$
 insert into im_metrics.daily(day,sku,clicks)
 select (now() at time zone 'Asia/Yerevan')::date,sku,1 from im_metrics.products where sku=product
 on conflict(day,sku) do update set clicks=im_metrics.daily.clicks+1;
$$;
create function public.imdram_is_owner() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from im_metrics.owners o join auth.users u on o.uid=u.id where o.uid=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null);
$$;
create function public.imdram_report() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.imdram_is_owner() then raise exception 'Forbidden' using errcode='42501';end if;
 with goals as (
 select s.owner,p.merchant,p.sku,b->>'closed_reason' reason,
 (b->>'closed_at' is null and b->>'unlock_date'>(now() at time zone 'Asia/Yerevan')::date::text
 and b->>'release_at' is null and case when pg_input_is_valid(b->>'balance','int4') and pg_input_is_valid(b->>'target','int4') then (b->>'balance')::int between 1 and (b->>'target')::bigint-1 else false end) active,
 (b->>'closed_at' is null and b->>'target'=b->>'balance') funded
 from public.imdram_demo s cross join lateral jsonb_array_elements(case when jsonb_typeof(s.payload->'boxes')='array' then s.payload->'boxes' else '[]'::jsonb end) b
 join im_metrics.products p on p.sku=b->>'sku'
 ), levels as (
 select merchant,sku,title from im_metrics.products union all select distinct merchant,null,null from im_metrics.products union all select null,null,null
 ), stats as (
 select l.merchant,l.sku,l.title,count(distinct g.owner) people,count(g.owner) goals,
 count(distinct g.owner) filter(where active) active,count(*) filter(where funded) funded,
 count(*) filter(where reason='purchase') purchases,count(*) filter(where reason='early_close') abandoned
 from levels l left join goals g on (l.merchant is null or l.merchant=g.merchant) and (l.sku is null or l.sku=g.sku)
 group by l.merchant,l.sku,l.title
 )
 select jsonb_build_object('accounts',(select count(*) from auth.users where email_confirmed_at is not null and deleted_at is null),
 'rows',jsonb_agg(to_jsonb(s)||jsonb_build_object(
 'clicks',(select coalesce(sum(d.clicks),0) from im_metrics.daily d join im_metrics.products p using(sku) where (s.merchant is null or p.merchant=s.merchant) and (s.sku is null or p.sku=s.sku)),
 'signups',(select count(*) from im_metrics.referrals r join auth.users u on u.id=r.uid join im_metrics.products p using(sku) where u.email_confirmed_at is not null and (s.merchant is null or p.merchant=s.merchant) and (s.sku is null or p.sku=s.sku))
 ))) into result from stats s;
 return result;
end $$;
revoke all on function public.imdram_report(),public.imdram_is_owner(),public.imdram_open(text) from public,anon,authenticated;
grant execute on function public.imdram_report(),public.imdram_is_owner() to authenticated;
grant execute on function public.imdram_open(text) to anon,authenticated;
commit;
