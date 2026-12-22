-- Qastha — lead pipeline in the owner inbox + photo management helpers.
-- Run once in the Supabase SQL editor. Every function is gated by the owner passphrase.

alter table public.messages add column if not exists status text not null default 'new';
alter table public.messages add column if not exists note text;
alter table public.messages add column if not exists updated_at timestamptz not null default now();

create or replace function public.owner_message_update(p_pass text, p_id uuid, p_status text default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode='28000'; end if;
  update public.messages m set
    status = coalesce(nullif(btrim(coalesce(p_status,'')),''), m.status),
    note = case when p_note is null then m.note else p_note end,
    updated_at = now()
  where m.id = p_id;
  return jsonb_build_object('ok', true);
end; $function$;
revoke all on function public.owner_message_update(text, uuid, text, text) from public;
grant execute on function public.owner_message_update(text, uuid, text, text) to anon, authenticated;

-- Replacing a listing's photos (order matters: the first photo is the cover).
create or replace function public.admin_listing_photos(p_pass text, p_ref text, p_photos text[])
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare n int; begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode='28000'; end if;
  update public.listings l set photos = coalesce(p_photos, '{}'::text[]) where upper(l.ref)=upper(btrim(p_ref));
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n>0);
end; $function$;
revoke all on function public.admin_listing_photos(text, text, text[]) from public;
grant execute on function public.admin_listing_photos(text, text, text[]) to anon, authenticated;

-- Orphan photos: Supabase blocks deleting storage objects with the public key, so the app
-- records the paths it could not delete and shows them in the owner panel for cleanup.
create table if not exists public.photo_orphans(path text primary key, ref text, added_at timestamptz not null default now());
alter table public.photo_orphans enable row level security;

create or replace function public.owner_orphans_add(p_pass text, p_paths text[])
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare n int; begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode='28000'; end if;
  insert into public.photo_orphans(path) select unnest(p_paths) on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('ok',true,'added',n);
end; $function$;
revoke all on function public.owner_orphans_add(text, text[]) from public;
grant execute on function public.owner_orphans_add(text, text[]) to anon, authenticated;

create or replace function public.owner_orphans_list(p_pass text)
returns table(path text, added_at timestamptz) language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode='28000'; end if;
  return query select o.path, o.added_at from public.photo_orphans o order by o.added_at desc limit 500;
end; $function$;
revoke all on function public.owner_orphans_list(text) from public;
grant execute on function public.owner_orphans_list(text) to anon, authenticated;

-- Deleting a lead, and a one-click purge of test numbers (0100000000x).
create or replace function public.owner_message_delete(p_pass text, p_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare n int; begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode='28000'; end if;
  delete from public.messages m where m.id = p_id;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n>0, 'deleted', n);
end; $function$;
revoke all on function public.owner_message_delete(text, uuid) from public;
grant execute on function public.owner_message_delete(text, uuid) to anon, authenticated;

create or replace function public.owner_messages_purge_tests(p_pass text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare n int; begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode='28000'; end if;
  delete from public.messages m where m.phone ~ '^0100000000[0-9]$' or m.phone = '01000000099';
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'deleted', n);
end; $function$;
revoke all on function public.owner_messages_purge_tests(text) from public;
grant execute on function public.owner_messages_purge_tests(text) to anon, authenticated;
