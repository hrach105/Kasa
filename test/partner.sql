begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); email1 text:=a::text||'@example.com'; r jsonb;
begin
insert into auth.users(id,email,email_confirmed_at) values(a,email1,now()),(b,b::text||'@example.com',now());
insert into im_metrics.products(sku,merchant,title) values('test_other','Other','Other');
perform set_config('request.jwt.claim.sub',(select uid::text from im_metrics.owners),true);
perform public.imdram_manage('grant','Mobi',email1);
perform set_config('request.jwt.claim.sub',a::text,true);
r:=public.imdram_partner_report();
if r?'accounts' or exists(select from jsonb_array_elements(r->'rows') x where x->>'merchant' is distinct from 'Mobi') or jsonb_array_length(r->'rows')<2 then raise exception 'scope'; end if;
perform public.imdram_set_product('iris',false);
if public.imdram_available('iris') then raise exception 'toggle'; end if;
begin perform public.imdram_set_product('test_other',false); raise exception 'cross store'; exception when insufficient_privilege then null; end;
begin perform public.imdram_manage('grant','Other',email1); raise exception 'escalation'; exception when insufficient_privilege then null; end;
begin perform public.imdram_report(); raise exception 'owner'; exception when insufficient_privilege then null; end;
perform set_config('request.jwt.claim.sub',b::text,true);
begin perform public.imdram_partner_report(); raise exception 'user'; exception when insufficient_privilege then null; end;
perform set_config('request.jwt.claim.sub',(select uid::text from im_metrics.owners),true);
perform public.imdram_manage('revoke','Mobi',a::text);
perform set_config('request.jwt.claim.sub',a::text,true);
if public.imdram_store() is not null then raise exception 'revoke'; end if;
end $$;
rollback;
