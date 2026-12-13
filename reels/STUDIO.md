# parreira.ca studio

One spec per post, four templates, every platform's files out the other end. The audit behind the templates is in `content/calendar-audit.md`.

## Make a post

1. Make a folder `content/posts/<YYYY-MM-DD>-<slug>/` with a `post.json`. Copy the example closest to what you want.
2. Photos: put real ones in `photos/<name>.jpg`, or describe them under `images` and run
   `NODE_USE_ENV_PROXY=1 node reels/imagegen.mjs content/posts/<folder>`. Real photos always win: the generator skips any file that exists.
3. `npm run studio -- content/posts/<folder>` (or `npm run studio` for every post).
4. Look at `out/preview.png`. Fix `post.json` and rebuild until it's right.

A post with `[VERIFY: …]` anywhere in it won't build except with `--draft` (to `out-draft/`, which can't be queued).

## The four series

Each series has its own look, so a post is recognisable before anyone reads the handle. Set `look`, `label` (series name and episode number) and `slides`. The slide types are listed at the top of `reels/series.mjs`.

| Look | Series | Built to earn | Example |
| --- | --- | --- | --- |
| `buy` | Buy: warm, dark documentary photo, cream serif, the key phrase in yellow italic | Swipes and saves | `2026-12-16-barbershop-or-barber` |
| `build` | Build: flat yellow, heavy black type, route lines over a cut-out photo, hypothetical numbers revealed late | Debate | `2026-12-30-two-routes` |
| `owner` | The Last Owner: black-and-white documentary story, yellow condensed headline | Shares | `2027-01-20-last-mechanic` |
| `decide` | Start or Buy: cream still life, huge serif, A/B on ruled lines | Comments | `2027-01-08-start-or-buy` |

`template: "reel"` (kinetic type, `2026-12-28-yellow-van`) is still there for Mondays without footage. Stat-led posts use `reels/editorial.mjs`, which refuses unsourced numbers.

Rules the specs follow:
- **Hypothetical stories, numbers and choices** set `footnote` ("A hypothetical story", "Hypothetical numbers"). It prints on the first and last slides. Captions say so too.
- **Generated photos are illustrative.** Never use them to show a real business or a real person. Swap in real photos whenever you have them.
- Wrap one phrase per headline in `*asterisks*` for the look's accent.
- Captions are separate per platform. The build warns on limits, on more than five hashtags, and on two platforms opening with the same words.

## Output

`out/instagram/` (01.jpg… or reel.mp4 + cover.png), `linkedin.pdf`, `bluesky.jpg`, `captions/`, `preview.png`, and `queue.json`.

## Queue it in the poster

Only once @parreira.ca is connected in the poster (Accounts → Connect Instagram). Posts arrive as "Needs review". Never set `status` yourself.

```sh
node reels/queue.mjs sql content/posts/<folder> instagram     # run the printed SQL with the Supabase connector
NODE_USE_ENV_PROXY=1 node reels/queue.mjs upload content/posts/<folder> instagram <id> <upload_token>
```

Bluesky works the same way with `bluesky`. LinkedIn waits on a small change to the poster: its ingest function has to accept `kind: "document"`. Until then, post `linkedin.pdf` by hand.
