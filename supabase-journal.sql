-- Lingua Amoris: private online storage for the journal's notes and the keeper's name.
--
-- Run on the live project on 2026-12-22 (migration journal_online_notes). It adds three new tables and four functions, and changes nothing that exists.
-- It uses the password already set for the letter, so public.letter has to exist first.
--
-- The tables have no policies at all, so the site's public key can neither read nor write them.
-- The only way in is through the functions below: the password buys a device its own random key,
-- and only a fingerprint of that key is stored.

begin;

create table public.journal_notes (
  quote_id   text primary key,          -- no link to quotes: a deleted verse must not take its note with it
  body       text not null default '',
  mood       text not null default '',
  updated_at timestamptz not null default now()
);

create table public.journal_keeper (
  id         smallint primary key default 1 check (id = 1),
  name       text not null default '',
  updated_at timestamptz not null default now()
);

create table public.journal_devices (
  key_hash   text primary key,
  linked_at  timestamptz not null default now()
);

alter table public.journal_notes   enable row level security;
alter table public.journal_keeper  enable row level security;
alter table public.journal_devices enable row level security;
revoke all on public.journal_notes, public.journal_keeper, public.journal_devices from anon, authenticated;

insert into public.journal_keeper (id) values (1);

-- Is this a device that gave the password?
create function public.journal_device_ok(device_key text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.journal_devices d
    where d.key_hash = encode(extensions.digest(journal_device_ok.device_key, 'sha256'), 'hex')
  );
$$;

-- The password, once per device. Answers with the device's key, or null if it is wrong.
create function public.link_journal(passcode text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  secret text;
  fresh  text;
begin
  select l.passcode_hash into secret from public.letter l where l.id = 1;
  if secret is null or passcode is null or extensions.crypt(passcode, secret) <> secret then
    perform pg_sleep(0.8); -- slow down guessing
    return null;
  end if;
  fresh := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.journal_devices (key_hash)
  values (encode(extensions.digest(fresh, 'sha256'), 'hex'));
  return fresh;
end;
$$;

create function public.open_journal(device_key text) returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce(public.journal_device_ok(device_key), false) then return null; end if;
  return json_build_object(
    'keeper', (select k.name from public.journal_keeper k where k.id = 1),
    'notes', coalesce(
      (select json_object_agg(n.quote_id, json_build_object('text', n.body, 'mood', n.mood)) from public.journal_notes n),
      '{}'::json)
  );
end;
$$;

-- An empty note is a note taken away.
create function public.save_journal_note(device_key text, verse text, words text, feeling text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.journal_device_ok(device_key), false) then return false; end if;
  if coalesce(words, '') = '' and coalesce(feeling, '') = '' then
    delete from public.journal_notes n where n.quote_id = verse;
  else
    insert into public.journal_notes as n (quote_id, body, mood)
    values (left(verse, 80), left(coalesce(words, ''), 1300), left(coalesce(feeling, ''), 40))
    on conflict (quote_id) do update
      set body = excluded.body, mood = excluded.mood, updated_at = now();
  end if;
  return true;
end;
$$;

create function public.save_journal_keeper(device_key text, name text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.journal_device_ok(device_key), false) then return false; end if;
  update public.journal_keeper k
    set name = left(coalesce(save_journal_keeper.name, ''), 80), updated_at = now()
    where k.id = 1;
  return true;
end;
$$;

revoke all on function public.journal_device_ok(text) from public, anon, authenticated;
revoke all on function public.link_journal(text), public.open_journal(text),
  public.save_journal_note(text, text, text, text), public.save_journal_keeper(text, text) from public;
grant execute on function public.link_journal(text), public.open_journal(text),
  public.save_journal_note(text, text, text, text), public.save_journal_keeper(text, text) to anon, authenticated;

commit;

-- To undo all of it:
--   drop function public.link_journal(text), public.open_journal(text), public.journal_device_ok(text),
--     public.save_journal_note(text, text, text, text), public.save_journal_keeper(text, text);
--   drop table public.journal_notes, public.journal_keeper, public.journal_devices;
