-- Qastha — owner inbox: read the messages table with the owner passphrase.
-- Run once in the Supabase SQL editor (Dashboard -> SQL -> New query).
-- Read-only: nothing here can delete or change a message.

create or replace function public.owner_messages(p_pass text, p_limit int default 200)
returns table (id bigint, topic text, name text, phone text, message text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare ok boolean;
begin
  select exists (select 1 from public.owner_auth oa where oa.pass_hash = crypt(p_pass, oa.pass_hash)) into ok;
  if not ok then raise exception 'not allowed'; end if;
  return query
    select m.id, m.topic, m.name, m.phone, m.message, m.created_at
    from public.messages m
    order by m.created_at desc
    limit greatest(1, least(coalesce(p_limit, 200), 500));
end;
$$;

revoke all on function public.owner_messages(text, int) from public;
grant execute on function public.owner_messages(text, int) to anon, authenticated;

-- The audit's test row cannot be deleted with the public key; with the service role:
--   delete from public.messages where topic = 'qa-probe-no-fields';
