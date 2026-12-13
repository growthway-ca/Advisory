# parreira.ca studio

One spec per post, four templates, every platform's files out the other end. The audit behind the templates is in `content/calendar-audit.md`.

## Make a post

1. Make a folder `content/posts/<YYYY-MM-DD>-<slug>/` with a `post.json`. Copy the closest example.
2. `npm run studio -- content/posts/<folder>` (or `npm run studio` for every post).
3. Look at `out/preview.png`. Fix the copy in `post.json` and rebuild until it's right.

A post with `[VERIFY: …]` anywhere in it won't build except with `--draft` (to `out-draft/`, which can't be queued).

## Templates

| Template | Use it for | What it's built to earn | Example |
| --- | --- | --- | --- |
| `question` | One sharp question. Slide 2 is your answer | Comments | `2026-12-18-skate-swap` |
| `fieldtest` | "I'd test it": a scene, a checklist, the cheapest test | Saves | `2027-01-06-laundromat-table` |
| `compare` | "Which would you buy?" A versus B, then a vote | One-letter comments | `2026-12-16-shop-or-barber` |
| `reel` | Kinetic type, one line at a time. Works on mute | Reach | `2026-12-28-yellow-van` |

Post 3 ("Who takes over") and other stat-led posts use `reels/editorial.mjs`, which refuses unsourced numbers.

Common fields: `date`, `pillar` (build, buy, owner, market, notes: sets the small series line), `captions.instagram`, `captions.linkedin`, `captions.bluesky`, `hashtags` (3 to 5), `alt`. Wrap a phrase in `*asterisks*` for the yellow underline. Use it once per post at most.

The build warns if a caption is over a platform's limit, if there are more than five hashtags, or if two platforms open with the same words.

## Output

`out/instagram/` (01.jpg… or reel.mp4 + cover.png), `linkedin.pdf`, `bluesky.jpg`, `captions/`, `preview.png`, and `queue.json`.

## Queue it in the poster

Only once @parreira.ca is connected in the poster (Accounts → Connect Instagram). Posts arrive as "Needs review". Never set `status` yourself.

```sh
node reels/queue.mjs sql content/posts/<folder> instagram     # run the printed SQL with the Supabase connector
NODE_USE_ENV_PROXY=1 node reels/queue.mjs upload content/posts/<folder> instagram <id> <upload_token>
```

Bluesky works the same way with `bluesky`. LinkedIn waits on a small change to the poster: its ingest function has to accept `kind: "document"`. Until then, post `linkedin.pdf` by hand.
