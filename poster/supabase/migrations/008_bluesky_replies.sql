-- A Bluesky text post can be a reply: reply_to holds the parent post's at:// URI, reply_context what the dashboard
-- shows about it ({author, text, url, likes}). category tags the daily Bluesky set (conversational, politics, ...).
alter table public.posts add column if not exists reply_to text;
alter table public.posts add column if not exists reply_context jsonb;
alter table public.posts add column if not exists category text;
