-- Bluesky accounts live alongside Instagram ones in ig_accounts (platform = 'bluesky'); the app password is kept in
-- Vault with set_ig_token(), the DID in ig_user_id and the account's PDS host in api_host. Text-only posts are kind 'text'.
alter table public.ig_accounts add column if not exists platform text not null default 'instagram';
alter table public.ig_accounts drop constraint if exists ig_accounts_platform_check;
alter table public.ig_accounts add constraint ig_accounts_platform_check check (platform in ('instagram', 'bluesky'));
alter table public.ig_accounts drop constraint if exists ig_accounts_api_host_check;
alter table public.ig_accounts add constraint ig_accounts_api_host_check
  check (platform = 'bluesky' or api_host in ('graph.facebook.com', 'graph.instagram.com'));
alter table public.posts drop constraint if exists posts_kind_check;
alter table public.posts add constraint posts_kind_check check (kind in ('reel', 'carousel', 'text'));
