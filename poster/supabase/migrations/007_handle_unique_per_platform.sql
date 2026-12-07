-- One handle can exist on Instagram and on Bluesky (growthway.ca is both), so handles are unique per platform.
alter table public.ig_accounts drop constraint if exists ig_accounts_handle_key;
alter table public.ig_accounts add constraint ig_accounts_platform_handle_key unique (platform, handle);
