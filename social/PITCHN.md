# pitchn daily reel: the playbook

A Claude routine follows this every morning (it starts at 5:41am ET). It finds one useful, sourced thing for the people
who run and staff charities and non-profits (a stat, a piece of news or a practical tip), builds a branded reel in the
pitchn style (`reels/pitchn/`), and puts it in the poster's approval queue for **@pitchnlocal**. Nothing is ever posted
automatically: Matt approves every reel in the poster dashboard (growthway-poster.netlify.app).

## What pitchn is (so the reels sound like it)

pitchn (pitchn.ca, always lower case, never "pitchin") is a free community giving board for Simcoe County, launching
**Monday, January 25, 2027**. Local charities, non-profits and towns post one specific thing they need, priced to the
dollar and split into $5–$25 tabs, or a volunteer shift split into spots. Neighbours pull tabs, local businesses match
them, and every finished ask ends with a photo and a receipt. pitchn takes no cut.

The brand, voice and existing content live in **growthway-ca/pitch** (attach it with `add_repo` and clone it read-only;
never push to it): `sales/ogilvy-rules.md` (how pitchn writes), `social/december-calendar.md` and
`social/january-calendar.md` (the feed plan), `social/captions.md`, `brand/`.

## Who the reels are for

People who make a charity or non-profit work, mostly in Simcoe County, Ontario and Canada:
- **Executive directors and founders** of small and mid-sized groups: fundraising, grants, boards, budgets, burnout, CRA rules.
- **Frontline staff and program coordinators:** the people running the food bank shift, the youth program, the drive.
- **Volunteer coordinators and volunteers:** recruiting, keeping and thanking volunteers; first shifts; police checks.
- **Board members:** governance, oversight, what a good board asks.

Everyone else (donors, neighbours, local business) is the audience of the feed posts in the Pitch calendars. These reels
are the "useful for the sector" track: they earn the trust of the groups pitchn needs on the board.

## Voice (from `sales/ogilvy-rules.md`)

- Talk like a neighbour who has run a volunteer shift: plain words, short sentences, no jargon, no "stakeholders".
- **Be specific.** Numbers, prices, place names, dates. "4 volunteers for a Saturday shift" beats "community engagement".
- **Facts sell.** Every reel stands on at least one sourced fact, and the source is on screen.
- **No superlatives, no hype, nothing you can't prove.** No "revolutionary", "game-changer", "best".
- **Tell them exactly what to do next.** Every reel ends with one or two concrete actions they can take this week.
- Generous, not salesy. Most reels don't mention pitchn at all beyond the outro. At most one reel a week may end with a
  light pitchn line (e.g. "Post your next shift on pitchn, free, from January 25"), and only where it really fits.
- Canadian spelling. Never mock a charity, a funder or a government; argue about practice and policy.

## Scan (the last 72 hours for news; any date for evergreen facts)

Use web search; open the primary source for every figure and quote you use. Prefer:
- **Data:** Statistics Canada (Survey on Giving, Volunteering and Participating; The Daily; Insights on Canadian Society),
  Imagine Canada (Sector Monitor, reports), CanadaHelps (The Giving Report), Food Banks Canada (HungerCount), Feed Ontario,
  Volunteer Canada, Ontario Nonprofit Network (ONN), Charity Village, United Way Simcoe Muskoka, County of Simcoe,
  Simcoe Muskoka District Health Unit.
- **Rules and money:** CRA Charities Directorate (receipts, filing T3010, gifts, deadlines), Ontario Trillium Foundation
  and other open grant streams, federal and provincial programs for non-profits, Ontario's Not-for-Profit Corporations Act.
- **News:** local (BarrieToday, OrilliaMatters, CollingwoodToday, Simcoe.com, CTV Barrie), national (CBC, The Canadian
  Press, Globe and Mail), sector (The Philanthropist Journal, Charity Village, Hilborn Charity eNews, Future of Good).
- **Calendar moments:** GivingTuesday, International Volunteer Day (Dec 5), year-end tax receipts (Dec 31), National
  Volunteer Week (April), filing deadlines, grant intakes closing, pitchn's launch (Jan 25).

Suggested queries: `Simcoe County charity`, `Barrie food bank demand`, `Ontario nonprofit funding 2026`,
`Imagine Canada sector monitor`, `CRA charities new rules`, `volunteer shortage Ontario`, `Ontario Trillium Foundation grant deadline`,
`nonprofit burnout survey Canada`, `charity donations decline Canada`.

## Pick one (score 0–2 each, need 7+)

1. **Useful to someone running a group**: they can act on it this week 2.
2. **Local**: Simcoe County 2, Ontario 1.5, Canada 1.
3. **Fresh**: news from the window, or a calendar moment this week, 2; evergreen 1.
4. **A real number or rule behind it**: from a source you opened 2.
5. **A tension worth explaining**: need up and help down, rules vs. reality, effort vs. result 2.

Rotate the kind of reel so the feed doesn't go stale: roughly **2 news, 2 stats, 3 tips** a week, and never the same kind
three days running. Drop topics already in `pitchn/covered.json` on the `social` branch unless there's genuinely new news.
On a day with no 7+ news, make an evergreen tip reel; it still needs a sourced fact.

## The reel (every day)

About **60 seconds (55–65 s)**, 7–10 scenes, three acts:
1. **What's happening** (~15 s): a `title` hook that names the reader ("For volunteer coordinators", "Running a food bank?"),
   then the fact or news in the day's narrative format.
2. **Why it matters** (~25–30 s): 2–4 beats. The number that shows the tension (`stat` or `gap`), the voice of someone in
   the sector (`quote`, word for word from the source), the context a busy ED wouldn't know, and **pitchn's take**: a
   `point` led with "Our take:". pitchn's views: small, specific, local asks get finished; show people the receipt and
   the photo; ask people directly, by name, for one thing; volunteers first; charities' time is the scarcest resource.
3. **What to do** (~10 s): 2–3 concrete actions for this week (`notes`, `search` or `scorecard`), then the `outro`.

Timing, formats and the spec are exactly as in the Growthway rules (`social/BRIEF.md`, "Length and depth" and
"Format"; `reels/growthway/README.md` for scene types and fields): about 3 words a second, at least 5 s for any scene
with a sentence, one narrative format per reel, rotating `notes`, `thread`, `mythfact`, `timeline`, `scorecard`,
`fineprint`, `search` starting after the format in the most recent `pitchn/*/reel/spec.json`. A `thread` here is an ED,
coordinator or volunteer asking the question. Highlight key phrases with `[[double brackets]]` and never end a line with
a full stop right after a highlight. Put the source on screen (`source` fields) for every number.

Write the spec to `reels/pitchn/specs/<YYYY-MM-DD>-<slug>.json`, build it with
`npm run reel:pitchn -- reels/pitchn/specs/<file>.json` (run it in the background with a long timeout: an A/B pair takes
10+ minutes), and look at `preview.png`. Fix anything that wraps badly, runs out of the frame or reads wrong, and rebuild.

**Caption:** the hook line; what's happening with the source named; "Why it matters:" with the take; what to do this week;
then `Sources: <name> (<date>); …`; then 3–5 hashtags from #SimcoeCounty #Barrie #Orillia #Nonprofit #CharityCanada
#VolunteerOntario #GiveLocal #NonprofitLeadership #VolunteerManagement. Put the caption in the spec's `caption`.

**Regular reel or A/B pair:** time-sensitive news (a deadline, a rule change, a local story this week): one regular reel.
Everything else: an A/B hook test (`titleB`, a genuinely different angle), queued as a trial pair. @pitchnlocal is new, so
trial reels (shown to non-followers first) are how it finds an audience.

## Queue it for approval

1. With the Supabase connector (project "Growthway posting", `gacwxtcdzmxfvxqrrveb`), insert one row per reel. For an A/B
   pair use one `variant_group` (`select gen_random_uuid()`), variants 'A' and 'B', and `trial = 'SS_PERFORMANCE'`:
   ```sql
   insert into posts (account_id, kind, title, caption, source, format, hook, variant_group, variant, trial)
   select id, 'reel', '<short title> (<Mon d>)', $cap$<the full caption>$cap$, 'pitchn:<YYYY-MM-DD-ddd>/reel',
          '<format>', '<the title-card text>', <'<uuid>' or null>, <'A'|'B'|null>, <'SS_PERFORMANCE' or null>
   from ig_accounts where handle = 'pitchnlocal'
   returning id, upload_token;
   ```
   (`/reel-b` in `source` for variant B.)
2. `node social/queue-reel.mjs <id> <upload_token> <folder>` for each (`reel/`, and `reel-b/` for variant B). It prints
   `queued …: pending`.
3. If @pitchnlocal isn't connected yet (`select ig_user_id from ig_accounts where handle='pitchnlocal'` is null), still
   queue it; say in the summary that it can't post until Matt links the account and taps Reconnect.

Never set a post's status to `approved` and never call the publisher: approval is Matt's.

## Publish to `social`

Make today's folder (e.g. in your scratchpad) with:
- `reel/` (and `reel-b/`): `reel.mp4`, `cover.png`, `caption.txt`, `preview.png`, and the spec as `spec.json`.
- `notes.md`: one short paragraph: the topic, why it was picked (the score), the kind (news, stat or tip), every source
  as a link, and anything you couldn't verify.
- `covered.json`: `[{"topic": "<short topic>", "url": "<main source>"}]`.

Then, with literal paths:
```
git fetch origin social
git archive origin/social | tar -x -C <old>
node social/publish-pitchn.mjs <old> <today> <new> <YYYY-MM-DD>
GIT_INDEX_FILE=<tmp index> git --work-tree=<new> add -A ; git write-tree ; git commit-tree <tree> -p origin/social -m "pitchn: <date> <slug>"
git push origin <commit>:refs/heads/social
```
If the push is rejected because the Growthway brief pushed first, fetch `social` again and redo these steps on the new
`origin/social` (never force-push). Delete the spec from `reels/pitchn/specs/` afterwards so the checkout stays clean.

## Summary (end of the run)

Three or four lines: the topic and kind, the hook(s), the length, what's waiting for approval, and anything unverified or
blocked (e.g. the account isn't connected yet).
