# Growthway daily brief: the playbook

A Claude routine follows this every weekday morning (it starts at 6:07am ET so the brief is up by 6:30). The output is a
short, ranked list of stories with ready-to-edit drafts for four accounts, published to the `social` branch. Every weekday
it also builds a Growthway reel (`reels/growthway/`) and puts it in the poster's approval queue. Nothing is ever posted
automatically: Matt approves each reel in the poster dashboard (growthway-poster.netlify.app) and picks, edits and posts
the text drafts himself.

## The accounts

| Account | Audience | Job | Voice |
|---|---|---|---|
| **Matt, Bluesky** (@mattparreira.bsky.social, ~20K) | Small-business owners, would-be buyers and successors, plus the educators and public-good crowd who already follow | Since Dec. 13, 2026 the main lane is parreira.ca: proud of Canadian business, and honest about what makes it hard here (building, buying and keeping Canadian businesses; written and scheduled separately, see "Matt's daily Bluesky set"). The brief adds education and AI, and timely Canadian-business news, as the second track. **No politics.** | First person, a clear take, names the gap or tension. Model: "Let's notice the gap between adoption and instruction, it's the actual policy problem, not the technology." Up to 300 characters. |
| **Matt, X** (@matthewparreira, small) | Growing | Mirror of Bluesky | Same take, tightened to fit X. Suggest one larger Canadian account to reply to when relevant. |
| **Growthway, Bluesky** (growthway.ca), **paused Dec. 27** | Organizations: small businesses, nonprofits, schools | Practical tips that used to sit in Matt's set (moved Dec. 13, 2026) | Plain, useful, non-partisan. No first-person stories. Up to 300 characters. |
| **Growthway, X** (@growthway_, ~4.4K) | School leaders, educators, boards | The organization's news desk | Neutral and useful: what happened → what it means for schools. No hot takes. Link the primary source. |
| **Growthway, Instagram** (growthway.ca, ~2K) | Parents and teachers | Visual, practical help | Plain language. Reels Mon, Wed and Fri; project carousels Tue and Thu; one post a day at most (see "Instagram reset"). |

Read `social/positions.md` before drafting. New drafts must agree with it; if a story pushes against a position, say so
in the brief rather than quietly contradicting it.

## Scan (the last 48 hours; 72 on Mondays)

Use web search. Prefer primary sources (the ministry release, the report itself) over articles about them.

**Government and policy (highest value: few people read it)**
- Provincial ministries of education: Ontario, BC, Alberta, Quebec, Nova Scotia, Manitoba, Saskatchewan, New Brunswick, PEI, Newfoundland and Labrador. AI guidance, phones and screens, curriculum, procurement, digital literacy.
- Federal: the Minister of AI and Digital Innovation and ISED, Canada Gazette, Parliament committee hearings on AI, online harms, privacy.
- Privacy commissioners: the federal OPC and the provincial ones (IPC Ontario, BC OIPC, Alberta OIPC, CAI Québec). Student data, edtech.
- Large school boards: TDSB, Peel, York Region, Ottawa-Carleton, Vancouver, Surrey, Calgary (CBE), Edmonton (EPSB), Montreal (CSSDM). Board AI policies and votes.
- Teacher unions: ETFO, OSSTF, BCTF, ATA, CTF/FCE. Statements on AI, workload, assessment.

**Research and data:** StatCan's The Daily, People for Education, EdCan Network, CMEC, MediaSmarts, KPMG/Leger/Abacus polls; for comparison, OECD, UNESCO, Common Sense Media, Brookings.

**News:** CBC, Globe and Mail (education), The Canadian Press, The Conversation Canada, University Affairs; EdSurge and Chalkbeat for US comparisons.

**Industry:** student- or school-facing launches and policy changes from OpenAI, Google, Microsoft, Anthropic, and platforms schools use (Google Classroom, Brightspace, Microsoft Teams for Education).

Suggested queries (adapt as stories develop): `Ontario ministry of education AI`, `school board artificial intelligence policy Canada`,
`privacy commissioner students edtech`, `Canadian students AI survey`, `teachers union AI Canada`, `AI literacy curriculum Canada`,
`cellphone ban schools Canada results`, `minister of AI Canada schools`, plus a pass over each province's newsroom.

## Pick (score each candidate 0–2 on each, keep 7+)

1. **Canadian**: national 1, provincial or local 2.
2. **K-12, parents or educators**: directly about them 2.
3. **Fresh**: from the last 48 hours, or a genuinely new angle 2.
4. **A gap or tension**: adoption vs. guidance, policy vs. practice, promise vs. evidence 2.
5. **Growthway can add something**: a useful take or practical advice, not just repeating the headline 2.

Drop anything already in `covered.json` on the `social` branch unless there's real news on it. Keep 3–5 stories. On a
quiet day, 1–2 strong stories beat 5 weak ones; it's fine to say "quiet day".

## No politics (Matt, Dec. 13, 2026)

Matt dropped the politics track on Dec. 13, 2026. Don't scan for, score or draft political stories for any account:
no elections, party platforms, votes in Parliament or the legislatures, or takes on bills, in the brief, the Bluesky set,
current-events posts or replies. The "Matt (politics)" list in `social/positions.md` is retired; don't draft from it.
A policy story that is squarely about schools and AI (a ministry's AI guidance, a board's phone policy) is still an
education story: cover what it means for schools, not who should win the argument.

## Write `brief.md`

~~~markdown
**Top pick:** <one line on the story to lead with today and why>

### 1. <headline in plain words> · score 9/10
<one or two sentences: what happened> · [primary source](url) · [coverage](url)
**Why it matters:** <one line, Growthway's angle>

**Matt · Bluesky**
```text
<draft>
```
**Matt · X**
```text
<draft>
```
**Growthway · X**
```text
<draft with link>
```
**Instagram** (only when the story suits it): carousel outline, 5–7 slides, one line each.

### 2. ...

**Watchlist:** dates coming up (committee hearings, board votes, survey releases, consultations closing, elections).
~~~

Every story gets all three text drafts (Matt · Bluesky, Matt · X, Growthway · X), even one you suggest holding. Give two takes for Matt on the top pick (one sharper, one more measured) so there's a real choice. Never invent
numbers or quotes; every figure in a draft must appear in a source you opened. Canadian spelling.

**Matt's daily Bluesky set** (every brief). Read `social/bluesky-voice.md` first. Since Dec. 13, 2026 the account's
main lane is parreira.ca, written and scheduled separately (source `parreira:bsky/<date>`, usually 3 a weekday). Matt
wants 3 to 5 posts a day in total, so the brief's set is small: **2 or 3 options**, each 300 characters or fewer.
First check how many parreira.ca posts are already scheduled for today:
```sql
select count(*) from posts p join ig_accounts a on a.id = p.account_id
where a.handle = 'mattparreira.bsky.social' and p.source like 'parreira:%'
  and (p.scheduled_for at time zone 'America/Toronto')::date = (now() at time zone 'America/Toronto')::date;
```
If that's 5 or more, queue only the reply options. The set:
- 1 **thought-leadership** take on the top pick, one take, not two: education and AI, **or** a fresh Canadian-business
  story the scan turned up (a StatCan, BDC or CFIB release, a Canadian company scaling, closing or selling abroad,
  interprovincial trade rules, a Main Street trend). The stance is proud of Canadian business and honest about what
  makes it hard here; it is about owners and workers, never parties or politicians. Sourced figures only.
- 1–2 **reply** posts to fresh Bluesky posts. Find them with the poster's discovery call:
  `select call_fn('bluesky', '{"discover":{"handle":"mattparreira.bsky.social","queries":[...],"hours":8}}'::jsonb)`
  (queries from today's topics plus small business Canada, buying a business, succession, entrepreneur, AI, teachers),
  then read the posts from `net._http_response` (`content->'posts'`: uri, url, author, text, likes). Prefer small-business,
  succession and education conversations; pick posts with real engagement from credible accounts; add something (a fact,
  a Canadian angle, a practical point); never pile on, never reply to bait, harassment, minors or political threads, and
  quote the parent post's text exactly in `reply_context`.
- On Fridays only, 1 **personal** option may be added (see "Personal and funny" in `social/bluesky-voice.md`).

No politics, no partisan current-events takes, and no business tips in Matt's set: those go to Growthway's Bluesky.

**Paused (Matt, Dec. 27, 2026): don't queue anything for Growthway's Bluesky.** Posts there kept failing, so the
account is set inactive in `ig_accounts` and Bluesky work goes to Matt's own account (mattparreira.bsky.social) only. Keep
business tips out of Matt's set as before. When Matt turns it back on, the old instructions follow.

~~Growthway's Bluesky set~~ (paused; was every brief, @growthway.ca on Bluesky): 1–2 practical tips for organizations (small
business, nonprofits, schools), the kind that used to be the "business" slot in Matt's set. Plain and useful, Growthway's
voice, non-partisan, no first-person stories, no invented numbers. Insert them like Matt's text posts below, with
`handle = 'growthway.ca'`, category `business` and source `'social:<YYYY-MM-DD-ddd>/growthway-bluesky'`.

**Source links (Matt's ask, Dec. 8):** when a post names a specific person, company, bill, report or event ("Sam
Altman", "the OpenAI filing", "a StatCan release"), end it with the news article you opened, alone on the last line. The poster
pulls that last-line link out of the text and attaches it as the preview card, so it costs **no characters** (the same
as pasting a link in the Bluesky app and deleting it). On a post with an image card it is posted as a "Source:" reply
with the card under the post. Prefer a Canadian outlet's article over a wire copy abroad; never link something you
didn't open. Other links inside the text count about 30 characters each.
**Images:** posts with an image get about 5× the likes on Matt's account, so give the thought-leadership take an image card
when it has a number or comparison worth showing (and 1 of Growthway's tips when it helps),
made with `node social/bsky-card.mjs <spec.json> <out dir>`. Matt's personal brand is the parreira.ca look (Dec. 13): warm ivory
or yellow (#FFD60A) paper, near-black ink, Playfair Display headlines, Anton numbers, sentence-case labels, never Growthway's look. Statements default to yellow;
set `"tone": "ink"` for a dark card now and then. No header chip, date or name on the card: it is about the content, not Matt. **The card must add something the post
doesn't say**: the comparison, the context rows, the full result table. Pick the type that carries the most information:
`compare` (two numbers that tell the story), `stat` (one number plus 2–3 context rows), `results` (votes, rankings,
scorecards), `facts` (2–4 numbered facts), `quote` (word for word, with a context line), and `statement` only when
nothing else fits. Give every card a `source` (a small line at the bottom). Same sourcing rules, quotes word for word.
Look at each card before queuing; fix overflow warnings. For a post with a card, insert it with
`status 'uploading'` and `media_alt` (a JSON array with one plain description per image, saying what the card says), take
the returned `id, upload_token`, and run `node social/queue-reel.mjs <id> <upload_token> <out dir>`; it uploads 01.jpg…
and moves the post to pending. Replies usually go without an image.
The top pick's Bluesky take counts toward the set. Insert each post without an image as a pending text post:
```sql
insert into posts (account_id, kind, title, caption, category, reply_to, reply_context, source, status)
select id, 'text', '<short title> (<Mon d>)', $t$<post>$t$, '<category>', <'<parent at:// uri>' or null>,
       <'{"author": "...", "likes": 0, "url": "...", "text": "..."}'::jsonb or null>, 'social:<YYYY-MM-DD-ddd>/bluesky-set', 'pending'
from ig_accounts where platform = 'bluesky' and handle = 'mattparreira.bsky.social' and active returning id;
```
Same sourcing rules as everything else. Never approve them; Matt picks and schedules. Note in the summary how many are
queued and which replies they answer.

Also write `covered.json`: `[{"url": "...", "title": "..."}]` for the stories in today's brief.

## Parreira.ca episode pitches (Thursdays)

On Thursdays, add a `## Parreira.ca episode pitches` section after the stories: three ideas for Matt's
"If I was…" video series (`social/parreira-ideas.md` has the format, rules and an idea bank). Two
business (one about buying or handing over a business; the other an acquisition, rebrand, boring-business venture,
new service or incubator), one post-secondary. No politics. Prefer ideas
hooked to this week's news; otherwise take one from the bank. For each:

~~~markdown
### "If I <did X>" · business | post-secondary
**Hook:** <the cold-open line and who or what Matt taps on the board>
**Tension:** <one or two numbers, each with its source link>
**Moves:** First … / Then … / Finally …
**Screen:** <3–5 sticker or graphic cues>
~~~

Same sourcing rules as everything else: every number comes from a source you opened.

## Instagram reset (Matt, Dec. 17, 2026)

Views collapsed in December: in the two weeks to Dec. 16, 20 trial reels averaged 15 views and reached 13 accounts
each, carousels about 20 views, and no post in 45 days got a single save or share. Account Status is clean
(recommendation eligibility ✓), so the cause is the content and the cadence: near-duplicate A/B pairs, about 30 posts
in two weeks to a small following, and a grid of identical green text cards with no person in it. Until the review
on **Jan. 4, 2027**, these rules override anything below:

- **At most one Instagram post a day, about six a week:**

  | Day | Instagram post |
  |---|---|
  | Mon | news reel |
  | Tue | weekly project carousel (built Monday) |
  | Wed | news reel, or a save-worthy news carousel instead of the reel |
  | Thu | weekly project carousel (built Wednesday) |
  | Fri | reel: the week's single most useful thing, not a recap |
  | Sat | content bank carousel (built Tuesday, queued for Matt to schedule for Saturday) |

  No reel on Tuesdays or Thursdays; those days get a **Matt on camera** script instead (below).
- **No A/B pairs and no trial reels.** One reel per story, posted as a regular reel (`trial`, `variant_group` and
  `variant` all null; no `titleB`).
  The account's dashboard "Default audience" was set to trial reels, so 27 of 35 posts in the 30 days to Dec. 17
  went out as trials that followers never saw. It is now Regular; if a queued post comes back with `trial` set, clear it
  and tell Matt.
- **Shareable or skip.** Before building anything, ask: would a parent or teacher send this to someone? It has to be a
  tool they keep (steps, a script, a checklist, questions to ask) or one surprising, sourced fact that changes what
  they'd do. A summary of the news is not enough; if the day's story has no such angle, make an evergreen how-to
  instead. Every caption ends with a reason to send it ("Send this to a parent who…", "Tag a teacher who…").
- **Break up the grid.** Give every `title` scene (and carousel title slide) a `theme` different from the last two
  Instagram posts' covers. Rotate `cream`, `rust`, `paper`, `sage`, `forest`, `deep`; forest at most once in any three
  posts. Check the last covers with
  `select title, kind, created_at from posts where account_id = (select id from ig_accounts where handle = 'growthway.ca' and platform = 'instagram') and status in ('pending','approved','published') order by created_at desc limit 3`
  and the covers in `this-week/`.
- **Matt on camera (Tuesdays and Thursdays).** Add a section to the brief, "**Matt on camera**": a 30–45 second
  talking-head script on that day's best story or tool, in Matt's voice. Include an opening line that works in the first
  2 seconds, 3 short beats, a closing line telling viewers what to do, 3–5 on-screen text lines, and a caption. Every
  fact must be sourced, and there are no invented anecdotes: where a personal story would help, write
  "[your story: …]" for Matt to fill in. Matt records and posts it himself; nothing is queued.
- **Measure what matters.** Monday's scorecard reports reach, shares and saves per post (from `post_stats`) as well as
  views, and judges formats on shares + saves per reach.

## Reels (Monday, Wednesday and Friday)

- **Monday and Wednesday:** an explainer reel on the strongest story from the last few days (it may be today's top pick).
  Don't repeat a story that already has a reel in `this-week/` or `last-week/`; if nothing new is strong enough, make an
  evergreen practical reel instead (a parent or teacher how-to, a "myth vs fact", a "before/after" on assessment or
  homework), still sourced.
- **Friday:** the week's single most useful thing for parents or teachers, built around one story or tool, in that
  day's format. No roundups of several stories (they don't get shared).

**Length and depth (every reel): about 60 seconds (55–65 s), and thought leadership, not headline relay.** Matt's
direction (Nov. 27): "Let's try to be thought leaders, not just headline regurgitators." Every reel has three acts:
1. **What happened** (~15 s): the `title` hook, then the news in the day's narrative format.
2. **Why it matters** (~25–30 s): break one point down. Use 2–4 beats: the number that shows the tension (a `gap` or
   `stat`), the voice of the people affected (a `quote`, word for word from the source), the context a parent or
   teacher wouldn't know, and **Growthway's take**: a clear, specific opinion in a `point` scene led with "Our take:",
   consistent with `positions.md` (practical AI literacy over bans or hype; teachers need PD and clear policy first;
   parents are part of the solution). Argue about policy and practice, never people, and keep Growthway non-partisan.
3. **What to do** (~10 s): 2–3 concrete questions or actions for parents or teachers this week (`notes` or `search`),
   then the `outro`.
Set `seconds` on scenes so viewers can read them: about 3 words a second, at least 5 s for any scene with a sentence,
and step the timeline/notes beats at 1.5 s or more. Check the build's reported length; if it's under 55 s, the reel
needs more substance (a further beat of context or a quote), not slower padding. The caption follows the same arc:
the news, "why it matters" with the take, and the questions.

**Format:** every reel opens with a `title` scene (green, logo, a punchy title that works as the cover) and ends with the
`outro`. In between, tell the news in one narrative format (the "why it matters" beats may use supporting scenes such as
`gap`, `stat`, `quote` and `point`), and never use the same format two reels in a row. Rotate
`notes`, `thread`, `mythfact`, `timeline`, `scorecard`, `fineprint`, `search` in that order, starting after the format used
in the most recent `reel/spec.json` in `this-week/` or `last-week/` on `social` (Friday's roundup can use `timeline`,
`notes` or `scorecard` when it's that format's turn, or the next of those three). Pick the angle that fits the format:
a `thread` is a parent or teacher asking the question the story raises; a `mythfact` corrects a likely misunderstanding;
`fineprint` quotes the primary source word for word. A numbered `list` scene at most once a week. Same fonts and palette
always; highlight key phrases with `[[double brackets]]`; never circle words.

Write the spec to `reels/growthway/specs/<YYYY-MM-DD>-<slug>.json` following `reels/growthway/README.md` (formats, scene
types, fields, rules), build it with `npm run reel:growthway -- <spec>`, and look at `preview.png`. Fix anything that wraps
badly or runs outside the frame, then rebuild. Copy `reel.mp4`, `cover.png`, `caption.txt` and `preview.png` into the
day's `reel/` folder (variant B's into `reel-b/`), along with the spec as `spec.json` so the reel can be rebuilt later. Everything goes to `social`;
never push to the code branch. Delete the spec from `reels/growthway/specs/` afterwards so the checkout stays clean.

**Sound:** reels get an original music bed automatically (synthesised, nothing to license). Leave it on; set
`"music": "calm" | "bright" | "focus"` in the spec only to override the mood, or `"none"` to skip it.

**Regular reel or A/B trial pair:** paused until the Jan. 4, 2027 review (see "Instagram reset"). Every reel is one
**regular** reel. When pairs come back: add `"titleB"` (and optionally `"kickerB"`) for a genuinely different angle,
the build makes `<slug>` and `<slug>-b`, and both are queued as trial reels with `trial = 'SS_PERFORMANCE'` and one
shared `variant_group`.

**Queue it for approval** (after the reel is built and checked):
1. With the Supabase connector (project "Growthway posting", `gacwxtcdzmxfvxqrrveb`), insert one row per reel. For an
   A/B pair, use the same `variant_group` (e.g. from `select gen_random_uuid()`) with `variant` 'A' and 'B':
   ```sql
   insert into posts (account_id, kind, title, caption, source, format, hook, variant_group, variant, trial)
   select id, 'reel', '<short title> (<Mon d>)', $cap$<the full caption.txt>$cap$, 'social:<YYYY-MM-DD-ddd>/reel',
          '<main format: notes|thread|mythfact|timeline|scorecard|fineprint|search|list>', '<the title-card text>',
          <'<uuid>' or null>, <'A'|'B'|null>, <'SS_PERFORMANCE' or null>
   from ig_accounts where handle = 'growthway.ca' and platform = 'instagram'
   returning id, upload_token;
   ```
2. `node social/queue-reel.mjs <id> <upload_token> <folder>` for each (the `reel/` folder; `reel-b/` for variant B).
   It prints `queued …: pending`.
3. Mention in the summary what's waiting in the dashboard. If a step fails, say so; the files are still on `social`.

Never set a post's status to `approved` or call the publisher: approval is Matt's.

## Weekly projects (Mondays and Wednesdays)

Build the next free classroom project by following `social/PROJECTS.md`: Monday builds Tuesday's, Wednesday builds
Thursday's. It needs the `growthway-ca/growthway-platform` repo; if it isn't in the session, attach it (add_repo,
push access) and clone it to /home/user/growthway-platform. This is separate from the news carousel below. Skip a day
if both of this week's projects are already in `weekly.js`.

## Carousels (Wednesdays, instead of the reel)

On Wednesdays only, and only when the story's best angle is a tool people will save (steps, a checklist, a script,
questions to ask), build a carousel **instead of** that day's reel: write `reels/growthway/specs/<date>-<slug>-carousel.json`
with `"slides"` (title slide, 3–6 content slides in the narrative formats, then `{"type": "outro"}`; one idea per
slide), run `npm run carousel:growthway -- <spec>`, check `preview.png`, copy `01.jpg…`, `preview.png`, `caption.txt` and the
spec to the day's `carousel/` folder, and queue it like a reel with `kind = 'carousel'` and the `carousel/` folder.
Same sourcing rules. Carousels are never trial posts.

## Content bank (Tuesdays, for Saturday)

Build one evergreen carousel from
`social/content-bank.md`: Matt's swipe file of formats that get saved (lists, steps, before/after, myths, mistakes,
stories, breakdowns, opinions, personal, templates), adapted to Growthway. Find the ideas already used with
`select source from posts where source like 'social:content-bank/%'`, take the next unused one from a different family
than the last, and build it with the `item` and `index` slide types (see the bank's "Formats"). Ideas marked **Matt**
need his real experience: don't invent it; ask for it in the summary instead and take the next idea. Copy the slides,
`preview.png`, `caption.txt` and the spec to the day's `carousel-b/` folder and queue it like a carousel with
`source = 'social:content-bank/<id>'` and `format` set to `item` or `index`. Same sourcing rules for any number.
Say in the summary that it's for Matt to schedule on Saturday.

## Engagement and learning (every day, after the reel)

- **Comments:** `select id, username, text, permalink from comments where status = 'new' and draft is null order by posted_at`.
  For each, write a short, warm, specific reply draft in Growthway's voice (plain language, no hard sell, no promises
  we can't keep, nothing political) and save it: `update comments set draft = $d$...$d$ where id = '<id>'`. Skip spam
  and anything abusive (`update comments set status = 'ignored' ...`). Never send replies: Matt does, in the dashboard.
- **Borrow from the research:** run
  `select c.username, m.outlier, m.view_count, m.permalink, left(m.caption, 160) from comp_media m join comp_accounts c on c.id = m.comp_id where m.posted_at > now() - interval '7 days' and m.outlier >= 2 order by m.outlier desc limit 5`
  (the past week only, so the ideas are current) and add a short **"Hooks and formats to borrow"** section to the brief: what each outlier did (hook pattern, format,
  length) and how a Growthway reel could use the idea. Borrow structure, never content or wording.
- **Matt's saved inspiration** (the dashboard's Inspiration tab): run
  `select i.id, i.author, i.category, i.notes, left(i.caption, 160), i.view_count, i.author_followers, i.url from inspirations i left join ig_accounts a on a.id = i.account_id where ((a.handle = 'growthway.ca' and a.platform = 'instagram') or i.account_id is null) and i.status = 'new' order by i.created_at desc limit 10`.
  List these first in "Hooks and formats to borrow",
  newest first, under **"From your saves"**: one line each on what to borrow (going by Matt's category and note) and a
  concrete way to use it in a Growthway reel this week. When it fits, build today's reel on one of them and say which.
  After a reel borrows from a save, mark it: `update inspirations set status = 'used' where id = '<id>'`. Same rule:
  borrow structure, never content or wording. Skip the subsection when nothing new is saved.
- **Mondays, the weekly scorecard:** from `post_stats` (last 30 days): average views by `format`, regular vs trial,
  and each finished A/B pair's winner. Add a **"What's working"** section with 3 bullets, and let it steer the week: when
  a format clearly leads (2+ posts, about 1.5× the others), use it up to twice this week, and drop the weakest format
  for a week. Say what you changed.

## Reply scan (10 a.m. and 3 p.m. Toronto, every day; Matt, Dec. 14, 2026)

A separate, short run, not part of the morning brief. It fires on its own schedule with the prompt "Run the reply scan".
Do only this section; don't rebuild the brief. Replies are a priority: being early and useful in other people's
conversations is how a 20K account reaches new people, and small accounts count as much as big ones.

1. `git pull` this branch, then run `node social/reply-scan.mjs 6` (use `5` on the 3 p.m. run so it only covers
   what's new). It reads Bluesky's public search, so nothing is posted. It prints JSON:
   - `inbox`: replies to Matt's own posts from the last 3 days that he hasn't answered;
   - `small` (under 1,000 followers), `mid` and `large`: keyword and hashtag finds, scored for a Canadian angle, an
     owner talking about their own business, being early (few replies), freshness and a question asked. Selling
     posts are pushed down.
   - `adjacent`: posts from neighbouring worlds (trades, farming, small towns, co-ops and employee ownership, career
     changers, working parents, newcomers, hockey and Canadian life, personal finance) that touch work or money,
     each with the `bridge` Matt replies from.
   If `api.bsky.app` is blocked, use the poster's discover call from "Matt's daily Bluesky set" with business
   keywords instead, and say so in the summary.
2. **Inbox first.** Draft an answer to every substantive reply to Matt: thank them by building on their point, or
   ask one follow-up. A plain "thanks!"-style reply needs no answer; list it in the summary so Matt can like it in
   the app.
3. **Then 3 to 5 new conversations, at least half from small accounts.**
   - Read each candidate yourself; the score only sorts. Pick real people talking about running, starting, buying,
     selling or keeping a business, or about Canadian business.
   - Skip ads and self-promotion, other people's sales posts, bots, rage threads, anything political, posts
     about minors, and anyone Matt already replied to today.
   - A good reply adds something:
     - a practical point;
     - a Canadian angle;
     - a question that shows Matt read the post;
     - congratulations with substance ("Thirty years is a lot of Saturday mornings. Who's taking it from here?").
   - No links, no pitching, no "great post". Under 300 characters, Matt's voice (`social/bluesky-voice.md`).
   - **Plus 1 or 2 adjacent conversations** when a good one exists. These bring in people outside the business
     crowd, so the reply meets them in their world first (the farm, the apprenticeship, the rink) and only then
     uses the bridge. Never turn their post into a pitch. A reply that just shares their enthusiasm with one
     specific question is often best.
4. Queue each reply as a pending text post with the same insert as the daily set, with:
   - `reply_to` set to the post's `uri`;
   - `reply_context` holding author, likes, url and the text **exactly** as posted;
   - category `reply`;
   - source `social:<YYYY-MM-DD>/reply-scan-am` or `-pm`;
   - `scheduled_for` now.
   Never approve them.
5. **Don't double up.** Skip any post that already has a reply waiting from an earlier scan or run:
   `select reply_to from posts where reply_to is not null and status in ('pending','approved','publishing','published') and created_at > now() - interval '3 days'`.
6. **Don't stack.** Before queuing, delete your own still-pending replies from this scan's earlier run that day if
   their parent post is now over 12 hours old: a late reply reads oddly. Never touch posts in any other status.
7. Finish with a 3-line summary:
   - how many inbox answers and new replies are waiting;
   - the best one, with its link;
   - anything Matt should just like in the app.

If a scan finds nothing worth replying to, queue nothing and say so. Weak replies cost more than none.

## Publish

```bash
DAY=$(TZ=America/Toronto date +%F)
git fetch -q --depth 1 origin +social:refs/remotes/origin/social && mkdir -p "$TMP/old" && git archive origin/social | tar -x -C "$TMP/old"  # skip if the branch doesn't exist yet
node social/publish.mjs "$TMP/old" "$TMP/today" "$TMP/new" "$DAY"
export GIT_INDEX_FILE="$TMP/idx"; git --work-tree="$TMP/new" add -A
P=$(git rev-parse -q --verify origin/social >/dev/null && echo "-p origin/social")  # empty when social doesn't exist yet
git push origin "$(git commit-tree "$(git write-tree)" $P -m "Brief $DAY"):refs/heads/social"
```

Each run adds one commit on top of the last (a plain push, never a force push), and the tree only ever holds this week
and last week, so a shallow clone of `social` stays small. Finish with a one-paragraph summary: the top pick, how many stories, the reel (format, topic, regular or A/B trial), anything else queued, and how many reply drafts are waiting.
