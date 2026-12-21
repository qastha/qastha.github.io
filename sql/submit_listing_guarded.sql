-- Q-11: submitting a listing goes through the server, not straight into the table.
-- Based on the deployed submit_listing(jsonb) read from pg_proc on 2026-12-20 09:10.
-- NOT RUN YET.

create table if not exists public.listing_submits (
  id bigserial primary key,
  ip text,
  ref text,
  created_at timestamptz not null default now()
);
alter table public.listing_submits enable row level security;
revoke all on public.listing_submits from anon, authenticated;
create index if not exists listing_submits_ip_idx on public.listing_submits(ip, created_at desc);

create or replace function public.submit_listing(p jsonb, p_hp text default null)
returns jsonb language plpgsql security definer set search_path TO 'public' as $function$
declare
  v public.listings; r text; x public.listings;
  v_ip text; v_n int; v_phone text;
begin
  if p is null or jsonb_typeof(p) <> 'object' then return jsonb_build_object('ok',false,'error','payload'); end if;

  if coalesce(btrim(p_hp),'') <> '' then return jsonb_build_object('ok',true,'ref','QS-00000','skipped',true); end if;

  begin
    v_ip := nullif(split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for',''),',',1),'');
  exception when others then
    v_ip := null;
  end;

  if v_ip is not null then
    select count(*) into v_n from public.listing_submits s
      where s.ip = v_ip and s.created_at > now() - interval '1 hour';
    if v_n >= 3 then return jsonb_build_object('ok',false,'error','too_many'); end if;
  end if;

  p := p - 'id' - 'created_at' - 'approved_at' - 'featured_at' - 'verified' - 'status' - 'featured' - 'ref';
  p := p || jsonb_build_object('status','pending','featured',false,'verified',false);

  if coalesce(nullif(p->>'price','')::numeric,0) <= 0 then return jsonb_build_object('ok',false,'error','price'); end if;
  if coalesce(nullif(p->>'size','')::numeric,0) <= 0 then return jsonb_build_object('ok',false,'error','size'); end if;

  v_phone := regexp_replace(coalesce(p->>'contact', p->>'phone', ''), '[^0-9]', '', 'g');
  if v_phone ~ '^20' then v_phone := '0' || substr(v_phone, 3); end if;
  if length(v_phone) = 10 then v_phone := '0' || v_phone; end if;
  if v_phone !~ '^01[0-9]{9}$' then return jsonb_build_object('ok',false,'error','phone'); end if;

  -- 2 listings a day for the same number, however it is written: 01..., +201..., 1... all count as one number
  select count(*) into v_n from public.listings l
    where l.created_at > now() - interval '24 hours'
      and right(regexp_replace(coalesce(l.phone, l.contact, ''), '[^0-9]', '', 'g'), 10) = right(v_phone, 10);
  if v_n >= 2 then return jsonb_build_object('ok',false,'error','too_many'); end if;
  if length(coalesce(p->>'type','')) = 0 or length(coalesce(p->>'type','')) > 40 then return jsonb_build_object('ok',false,'error','type'); end if;
  if length(coalesce(p->>'details','')) > 2000 then return jsonb_build_object('ok',false,'error','details'); end if;
  if length(coalesce(p->>'place','')) > 200 then return jsonb_build_object('ok',false,'error','place'); end if;
  if jsonb_array_length(coalesce(p->'photos','[]'::jsonb)) > 12 then return jsonb_build_object('ok',false,'error','photos'); end if;

  loop
    r := 'QS-' || (10000 + floor(random()*90000))::int;
    exit when not exists(select 1 from public.listings where upper(ref)=upper(r));
  end loop;
  p := p || jsonb_build_object('ref', r);

  x := jsonb_populate_record(null::public.listings, p);
  insert into public.listings ( ref, status, data, photos, featured, featured_requested, discount, type, price,
    price_after_discount, fee_due, contact, phone, tour_url, sub, readiness, delivery_date, gov, city, place, size,
    floor, garden, rooms, baths, year, finish, payment_type, min_down_payment, months, papers, details,
    old_price_per_m2, new_price_per_m2, verified )
  values ( x.ref, 'pending', coalesce(x.data,'{}'::jsonb), coalesce(x.photos,'{}'::text[]), false,
    coalesce(x.featured_requested,false), x.discount, x.type, x.price, x.price_after_discount, x.fee_due,
    x.contact, x.phone, x.tour_url, x.sub, coalesce(x.readiness,'ready'), x.delivery_date, x.gov, x.city,
    x.place, x.size, x.floor, x.garden, x.rooms, x.baths, x.year, x.finish, coalesce(x.payment_type,'cash'),
    x.min_down_payment, x.months, x.papers, x.details, x.old_price_per_m2, x.new_price_per_m2, false )
  returning * into v;

  insert into public.listing_submits(ip, ref) values (v_ip, v.ref);
  return jsonb_build_object('ok',true,'ref',v.ref,'id',v.id);
end $function$;

revoke all on function public.submit_listing(jsonb, text) from public;
grant execute on function public.submit_listing(jsonb, text) to anon, authenticated;
drop function if exists public.submit_listing(jsonb);
