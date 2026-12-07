-- LinkedIn accounts (platform = 'linkedin'): the member URN in ig_user_id, api_host 'api.linkedin.com', the OAuth
-- access token in Vault via set_ig_token(). Tokens last about 60 days: token_expires_at drives the reconnect warning.
-- Document posts (a PDF carousel built from the slide JPEGs) are kind 'document'.
alter table public.ig_accounts drop constraint if exists ig_accounts_platform_check;
alter table public.ig_accounts add constraint ig_accounts_platform_check check (platform in ('instagram', 'bluesky', 'linkedin'));
alter table public.ig_accounts drop constraint if exists ig_accounts_api_host_check;
alter table public.ig_accounts add constraint ig_accounts_api_host_check
  check (platform <> 'instagram' or api_host in ('graph.facebook.com', 'graph.instagram.com'));
alter table public.ig_accounts add column if not exists token_expires_at timestamptz;
grant select (token_expires_at) on public.ig_accounts to authenticated;
alter table public.posts drop constraint if exists posts_kind_check;
alter table public.posts add constraint posts_kind_check check (kind in ('reel', 'carousel', 'text', 'document'));

-- One-time OAuth states (service role only).
create table if not exists public.oauth_states (
  state text primary key,
  return_to text not null,
  created_at timestamptz not null default now()
);
alter table public.oauth_states enable row level security;
revoke all on public.oauth_states from anon, authenticated;
