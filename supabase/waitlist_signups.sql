-- SQUAD Drop 001 waitlist
-- Run once in Supabase -> SQL Editor.
--
-- Row Level Security is ON with no policies, so the anon and authenticated
-- roles can neither read nor write this table. The server uses the
-- service_role key, which bypasses RLS. Never send that key to the browser.

create table if not exists public.waitlist_signups (
  id         bigint generated always as identity primary key,
  whatsapp   text not null unique,
  email      text not null unique,
  consent    boolean not null default true check (consent),
  created_at timestamptz not null default now()
);

alter table public.waitlist_signups enable row level security;

revoke all on table public.waitlist_signups from anon, authenticated;
grant all on table public.waitlist_signups to service_role;

grant usage, select on sequence public.waitlist_signups_id_seq to service_role;
revoke all on sequence public.waitlist_signups_id_seq from anon, authenticated;

comment on table public.waitlist_signups is
  'Drop 001 waitlist members. No public policies; service_role only.';
