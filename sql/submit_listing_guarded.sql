-- Q-11: submitting a listing goes through the server, not straight into the table.
-- Drafted 2026-12-20. NOT RUN. First step before running: read the deployed
-- submit_listing(jsonb) from pg_proc and diff it against this file, because this
-- draft is based on the copy saved on 2026-12-04.
--
-- Why: today the anon key can insert straight into public.listings with
-- status='pending' and any ref it likes. There is no validation, no honeypot and
-- no rate limit, so anyone can flood the table (proved 2026-12-20 with a real
-- insert that returned 201).
--
-- What this does:
--   * the reference is generated on the server, never taken from the caller;
--   * status/featured/verified are forced, whatever the caller sends;
--   * price, size, type, phone, and text lengths are checked;
--   * a honeypot field silently accepts and discards bot submissions;
--   * 3 submissions per IP per hour.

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
returns jsonb language plpgsql security definer set search_path = public as $f$
declare
  v_ip text;
  v_n int;
  v_phone text;
  v_price numeric;
  v_size numeric;
  v_type text;
  v_ref text;
  v_row public.listings;
begin
  if p is null or jsonb_typeof(p) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'payload');
  end if;

  -- honeypot: a real visitor never fills this field.
  if coalesce(btrim(p_hp), '') <> '' then
    return jsonb_build_object('ok', true, 'ref', 'QS-00000', 'skipped', true);
  end if;

  begin
    v_ip := nullif(split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1), '');
  exception when others then
    v_ip := null;
  end;

  -- 3 per IP per hour. No IP means no limit, same fail-open rule as the owner lock.
  if v_ip is not null then
    select count(*) into v_n from public.listing_submits s
     where s.ip = v_ip and s.created_at > now() - interval '1 hour';
    if v_n >= 3 then
      return jsonb_build_object('ok', false, 'error', 'too_many');
    end if;
  end if;

  -- the caller cannot set the fields that decide visibility
  p := p - 'id' - 'created_at' - 'approved_at' - 'featured_at' - 'verified' - 'status' - 'featured' - 'ref';
  p := p || jsonb_build_object('status', 'pending', 'featured', false, 'verified', false);

  v_price := coalesce(nullif(p ->> 'price', '')::numeric, 0);
  v_size  := coalesce(nullif(p ->> 'size', '')::numeric, 0);
  v_type  := btrim(coalesce(p ->> 'type', ''));
  v_phone := regexp_replace(coalesce(p ->> 'contact', p ->> 'phone', ''), '[^0-9+]', '', 'g');

  if v_price <= 0 then return jsonb_build_object('ok', false, 'error', 'price'); end if;
  if v_size <= 0 then return jsonb_build_object('ok', false, 'error', 'size'); end if;
  if v_type = '' or length(v_type) > 40 then return jsonb_build_object('ok', false, 'error', 'type'); end if;
  if v_phone !~ '^(01[0-9]{9}|\+?[0-9]{11,15})$' then return jsonb_build_object('ok', false, 'error', 'phone'); end if;
  if length(coalesce(p ->> 'details', '')) > 2000 then return jsonb_build_object('ok', false, 'error', 'details'); end if;
  if length(coalesce(p ->> 'place', '')) > 200 then return jsonb_build_object('ok', false, 'error', 'place'); end if;
  if jsonb_array_length(coalesce(p -> 'photos', '[]'::jsonb)) > 12 then
    return jsonb_build_object('ok', false, 'error', 'photos');
  end if;

  -- reference comes from the server, and never collides with an existing one
  loop
    v_ref := 'QS-' || (10000 + floor(random() * 90000))::int;
    exit when not exists (select 1 from public.listings l where upper(l.ref) = upper(v_ref));
  end loop;
  p := p || jsonb_build_object('ref', v_ref);

  insert into public.listings select * from jsonb_populate_record(null::public.listings, p)
  returning * into v_row;

  insert into public.listing_submits(ip, ref) values (v_ip, v_ref);

  return jsonb_build_object('ok', true, 'ref', v_row.ref, 'id', v_row.id);
end $f$;

revoke all on function public.submit_listing(jsonb, text) from public;
grant execute on function public.submit_listing(jsonb, text) to anon, authenticated;

-- The old one-argument version must go, otherwise the direct path stays open.
-- The client sends the honeypot as a second argument (see assets/app.js).
drop function if exists public.submit_listing(jsonb);

-- Tests once the sign-in is back:
-- 1) insert straight into public.listings with status='published' and
--    Prefer: return=representation -> must be refused by the policy/grant.
-- 2) call submit_listing 4 times from one IP in a minute -> the 4th returns {ok:false,error:'too_many'}.
-- 3) call it with p_hp filled -> {ok:true,skipped:true} and no row appears.
-- 4) call it with price 0 -> {ok:false,error:'price'} and no row appears.
-- 5) call it with a ref of my choosing -> the returned ref is not that one.
