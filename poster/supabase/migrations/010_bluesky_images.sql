-- Bluesky text posts can carry up to 4 images: storage paths in posts.media (as carousels do), alt text in media_alt.
alter table public.posts add column if not exists media_alt jsonb;
grant select (media_alt) on public.posts to authenticated;
