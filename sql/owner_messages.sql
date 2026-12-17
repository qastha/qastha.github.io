-- Qastha — owner inbox: read the messages table with the owner passphrase.
-- Run once in the Supabase SQL editor (Dashboard -> SQL -> New query).
-- Read-only: nothing here can delete or change a message.
-- Returns the listing code (ref) so the owner sees which property each request is about.

drop function if exists public.owner_messages(text, integer);

create function public.owner_messages(p_pass text, p_limit int default 200)
returns table (id uuid, topic text, name text, phone text, ref text, message text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.ops_owner_ok(p_pass) then raise exception 'denied' using errcode = '28000'; end if;
  return query
    select m.id, m.topic, m.name, m.phone, m.ref, m.message, m.created_at
    from public.messages m
    order by m.created_at desc
    limit greatest(1, least(coalesce(p_limit, 200), 500));
end;
$$;

revoke all on function public.owner_messages(text, int) from public;
grant execute on function public.owner_messages(text, int) to anon, authenticated;
