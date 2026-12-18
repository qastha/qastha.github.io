-- Qastha — تقييمات المتعاملين + توثيق المعلن.
-- كل الدوال محمية بكلمة سر المالك أو بشرط «تواصل حقيقي»، ومفيش أي تقييم من غير تواصل.
-- شغّله مرة واحدة من Supabase: SQL editor -> New query -> Run.

-- 1) جدول التقييمات. رقم التليفون بيتخزن للمنع والتكرار بس، وعمره ما بيظهر للزائر.
create table if not exists public.ratings(
  id uuid primary key default gen_random_uuid(),
  ref text not null,
  phone text not null,
  stars int not null check (stars between 1 and 5),
  comment text,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists ratings_one_per_phone on public.ratings (upper(ref), phone);
create index if not exists ratings_by_ref on public.ratings (upper(ref));
alter table public.ratings enable row level security;
-- مفيش policy: الزائر مش بيقرا الجدول مباشرة، بيقرا من الدوال اللي تحت بس.

-- 2) تطبيع رقم التليفون: 01000000000 / +201000000000 / 00201000000000 -> 01000000000
create or replace function public.phone_norm(p text)
returns text language sql immutable as $$
  select case
    when p is null then null
    when right(regexp_replace(p,'[^0-9]','','g'),11) like '01%' then right(regexp_replace(p,'[^0-9]','','g'),11)
    else null
  end;
$$;

-- 3) هل الشخص ده يحق له يقيّم الإعلان ده؟ (كلّم المعلن فعلًا عن الوحدة دي، ومقيّمش قبل كده)
create or replace function public.rating_eligible(p_ref text, p_phone text)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare ph text; contacted boolean; rated boolean;
begin
  ph := public.phone_norm(p_phone);
  if ph is null then return jsonb_build_object('ok',false,'reason','phone'); end if;
  select exists(select 1 from public.messages m where public.phone_norm(m.phone)=ph and upper(coalesce(m.ref,''))=upper(btrim(p_ref))) into contacted;
  if not contacted then return jsonb_build_object('ok',false,'reason','no_contact'); end if;
  select exists(select 1 from public.ratings r where upper(r.ref)=upper(btrim(p_ref)) and r.phone=ph) into rated;
  if rated then return jsonb_build_object('ok',false,'reason','already'); end if;
  return jsonb_build_object('ok',true);
end; $f$;
revoke all on function public.rating_eligible(text,text) from public;
grant execute on function public.rating_eligible(text,text) to anon, authenticated;

-- 4) حفظ تقييم. نفس الشروط على السيرفر، فمحدش يقدر يكتب تقييم من غير تواصل حتى لو عدّل الصفحة.
create or replace function public.submit_rating(p_ref text, p_phone text, p_stars int, p_comment text default null)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare ph text; chk jsonb; own text;
begin
  chk := public.rating_eligible(p_ref, p_phone);
  if (chk->>'ok')::boolean is not true then return chk; end if;
  if p_stars is null or p_stars < 1 or p_stars > 5 then return jsonb_build_object('ok',false,'reason','stars'); end if;
  ph := public.phone_norm(p_phone);
  -- صاحب الإعلان مش بيقيّم إعلانه
  select public.phone_norm(l.contact) into own from public.listings l where upper(l.ref)=upper(btrim(p_ref)) limit 1;
  if own is not null and own = ph then return jsonb_build_object('ok',false,'reason','owner'); end if;
  insert into public.ratings(ref,phone,stars,comment)
  values (upper(btrim(p_ref)), ph, p_stars, nullif(btrim(coalesce(p_comment,'')),''));
  return jsonb_build_object('ok',true);
exception when unique_violation then
  return jsonb_build_object('ok',false,'reason','already');
end; $f$;
revoke all on function public.submit_rating(text,text,int,text) from public;
grant execute on function public.submit_rating(text,text,int,text) to anon, authenticated;

-- 5) تقييمات إعلان للعرض العام: النجوم والتعليق والتاريخ بس، من غير أرقام ولا أسماء.
create or replace function public.listing_ratings(p_ref text)
returns table (id uuid, stars int, comment text, created_at timestamptz)
language sql security definer set search_path = public as $$
  select r.id, r.stars, r.comment, r.created_at
  from public.ratings r
  where upper(r.ref)=upper(btrim(p_ref)) and r.hidden=false
  order by r.created_at desc
  limit 50;
$$;
revoke all on function public.listing_ratings(text) from public;
grant execute on function public.listing_ratings(text) to anon, authenticated;

-- 6) متوسط التقييم لكل الإعلانات مرة واحدة (عشان كارت العقارات ميعملش استعلام لكل وحدة).
create or replace function public.rating_stats()
returns table (ref text, n int, avg_stars numeric)
language sql security definer set search_path = public as $$
  select upper(r.ref), count(*)::int, round(avg(r.stars)::numeric,1)
  from public.ratings r where r.hidden=false
  group by upper(r.ref);
$$;
revoke all on function public.rating_stats() from public;
grant execute on function public.rating_stats() to anon, authenticated;

-- 7) المالك يخفي تقييم مسيء (مش بيمسحه، عشان يفضل في السجل).
create or replace function public.owner_rating_hide(p_pass text, p_id uuid, p_hidden boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $f$
begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode='28000'; end if;
  update public.ratings r set hidden = coalesce(p_hidden,true) where r.id = p_id;
  return jsonb_build_object('ok', found);
end; $f$;
revoke all on function public.owner_rating_hide(text,uuid,boolean) from public;
grant execute on function public.owner_rating_hide(text,uuid,boolean) to anon, authenticated;
