-- The dashboard reads posts and ig_accounts through column-level grants; new columns need adding here.
grant select (reply_to, reply_context, category) on public.posts to authenticated;
grant select (platform) on public.ig_accounts to authenticated;
