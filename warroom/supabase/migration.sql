-- Content war room: three models pitch, cross-examine, revise, vote and produce one content package.
-- New tables only; nothing that already posts is touched. Admin-only like every other table in this project.

create table public.warroom_sessions (
  id uuid primary key default gen_random_uuid(),
  goal text not null,
  seed text,                                  -- an idea Matt wants tested (e.g. the skate episode)
  platforms text[] not null default '{instagram,linkedin,bluesky}',
  step text not null default 'brief',         -- brief, pitch, critique, revise, vote, produce, done
  status text not null default 'idle' check (status in ('idle','running','done','failed')),
  seats jsonb,                                -- which models sat in which seat
  evidence text,                              -- the evidence pack every seat saw
  result jsonb,                               -- the winning package
  cost_usd numeric not null default 0,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.warroom_turns (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.warroom_sessions(id) on delete cascade,
  step text not null,
  seat text not null,                         -- scout, strategist, producer
  model text,
  status text not null default 'running' check (status in ('running','done','failed','skipped')),
  quip text,                                  -- one line for the speech bubble
  content text,                               -- the raw reply
  data jsonb,                                 -- the parsed reply
  sources jsonb,                              -- links the model searched
  tokens_in int, tokens_out int, cost_usd numeric,
  error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  unique (session_id, step, seat)
);
create index warroom_turns_session on public.warroom_turns (session_id, id);

-- The house brief every seat reads: who Matt is, the formats, the checks, lessons learned. Editable in the page.
create table public.warroom_docs (
  key text primary key,
  body text not null,
  updated_at timestamptz not null default now()
);

create trigger warroom_sessions_touch before update on public.warroom_sessions for each row execute function public.touch_updated_at();

alter table public.warroom_sessions enable row level security;
alter table public.warroom_turns enable row level security;
alter table public.warroom_docs enable row level security;
create policy warroom_sessions_admin on public.warroom_sessions for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy warroom_turns_admin on public.warroom_turns for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy warroom_docs_admin on public.warroom_docs for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

grant all on public.warroom_sessions, public.warroom_turns, public.warroom_docs to service_role;
grant usage, select on sequence public.warroom_turns_id_seq to service_role;
-- The page reads everything and edits the house brief and session goals; the function does the rest.
grant select, delete on public.warroom_sessions, public.warroom_turns to authenticated;
grant select, insert, update on public.warroom_docs to authenticated;
