# Growthway weekly projects

Two free classroom projects a week. Each one is a full lesson on growthway.ca/projects, an Instagram carousel, and
(once LinkedIn is connected) a LinkedIn document post. Matt approves every post; never approve or publish.

## Cadence

- **Monday brief** builds the project that goes out **Tuesday**. **Wednesday brief** builds Thursday's.
- One elementary (Grades 2 to 8) and one secondary (Grades 9 to 12) project each week.
- Rotate subjects: don't repeat a subject within two weeks. Prefer an empty shelf (see "Find a gap").
- Tie to the week when it fits (Hour of AI, elections, Earth Day, exam season), but the lesson must stand on its own.

## Where things live

- Library code: repo `growthway-ca/growthway-platform`, file `content/library/projects/weekly.js` (newest first).
  Field reference: `content/library/README.md`. The site is served at growthway.ca/projects through a Netlify proxy
  to the Vercel production deploy, so a merge to that repo's `main` publishes it.
- Carousel and caption files: `social` branch of this repo, `projects/<date>-<id>/`.

## Steps

1. **Find a gap.** In growthway-platform: `npm run shelf-gaps -- <grade> [subject]` lists shelves with no project.
2. **Pick the tier and lens.** The tier is set by grade (`tiers.js`): Grades 2 to 4 students never use AI; 5 to 7 only a
   teacher-built tool; 8 to 12 use AI and disclose. Alternate lenses week to week.
3. **Quote the curriculum.** Find the expectation page on dcp.edu.gov.on.ca and run
   `NODE_PATH=$(npm root -g) node social/ontario-curriculum.cjs <url>`. Copy one to three expectations exactly, with
   code, course and URL. Never write a code or wording from memory. If the page won't render, leave the project out.
4. **Other provinces.** One or two notes in `provinces`. Pointers only ("fits a senior law or politics course"); no
   outcome codes from other provinces unless you've opened the official document and quote it.
5. **Write the project** in `weekly.js`: `published` (the post date), `hook`, `goal`, `teacherRole`, `task`,
   `materials`, 4 to 6 `steps`, `mustStayHuman`, `aiRemovedBy` (resistant) , `evidence`, `thinking`, `time`,
   `expectations`, `provinces`, `pairWith` when an existing project is the other lens, `status: 'example'`.
6. **Check and build:** `npm run check:library` and
   `NEXT_PUBLIC_SUPABASE_URL=https://x.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=x npm run build`. Commit to
   `main` and push (the site updates in about a minute). Check `https://growthway.ca/projects/project/<id>`.
7. **Carousel** (`reels/growthway/specs/<date>-project-<id>.json`, run `npm run carousel:growthway -- <spec>`):
   - title: kicker `Free lesson · Grade N <Subject>`, the project title with one `[[word]]`, a one-line sub
   - list "How it runs": exactly 4 short items (5 overflows)
   - notes "You need" or a scorecard that shows the core tool (e.g. the claim-check table)
   - point "What must stay human:"
   - optional point "Close with:" the closing question
   - scorecard "Ontario curriculum": one row per expectation, short label, `source` naming the course
   - outro
   Check `preview.png`. Caption: what happens, why it works for AI literacy, the Ontario codes, a line for other
   provinces, "Full lesson, free: growthway.ca/projects (link in bio)", a question, 6 or 7 hashtags.
8. **Queue for Instagram** (Growthway account, carousel, `category = 'project'`, scheduled 12:30 ET on the post date):
   ```sql
   insert into posts (account_id, kind, title, caption, source, format, hook, category, scheduled_for)
   select id, 'carousel', 'Project: <title> (<Mon d>)', $c$<caption.txt>$c$, 'social:projects/<date>-<id>', 'list',
          '<title-slide text>', 'project', '<date> 12:30:00-05'
   from ig_accounts where handle = 'growthway.ca' and platform = 'instagram'
   returning id, upload_token;
   ```
   then `node social/queue-reel.mjs <id> <upload_token> reels/growthway/out/<slug>`.
9. **LinkedIn** (when a `platform = 'linkedin'` account exists): queue a second post on that account with
   `kind = 'document'`, the same slides (the uploader builds the PDF), a LinkedIn caption (first two lines carry it;
   the link `https://growthway.ca/projects/project/<id>` goes in the text, it is clickable there), `category = 'project'`.
10. **Explainer videos** (every project): add the lesson to `reels/explainers/lessons.mjs`. Curriculum quotes go in
    word for word with `[[highlights]]`. Add one demo scene that shows the lesson happening, with examples labelled
    "Example". For the vertical cut, add `vhook` (the scroll-stopping line, e.g. "Teach Grade 4 coding & AI literacy
    with <em>zero screens</em>"), `vsteps` (three short beats) and `shareTo` ("Grade 4 teacher").
    Run `node reels/explainers/lesson.mjs <id>` and `... --portrait`. The template handles the rest:
    - Growthway palette only (Forest #1F3D2C, Sage #DCEAC9, Oat #F7F5EE, Copper #C4632A), with the logo and name on
      the opening frame.
    - **16:9 (lesson page), about 60-75 s, instructional:** title, where it fits, goal, how it runs, demo, what stays
      human, skills, why it works, evidence. It closes on "Want AI-resistant lessons like this built for your faculty?
      Book a PD day at growthway.ca" (viewers are already on the free lesson page).
    - **9:16 (Instagram/LinkedIn), ~43 s, hand-cut** in the Robot Teacher format, built with the helpers in
      `reels/explainers/handcut.mjs` (see `handcuts.mjs` for five worked examples) and set as the lesson's `vertical`:
      0:00-0:04 an exaggerated close-up hook with an impact word (BUMP!, WRONG!, MISS!, a WRONG stamp) under an
      uppercase hook line; 0:04-0:10 the setup snaps in (four short lines, the last in Copper); 0:10-0:19 the core action;
      0:19-0:26 a level-up beat; 0:26-0:35 three quick proof beats (curriculum flash, why it works, the core truth of
      AI); 0:35-0:43 the Sage end card ("Send to a <teacher>", logo building in the centre, "The full lesson is free ·
      growthway.ca/projects"). A faint Growthway Projects lockup sits top-left, and every beat has sound cues (`sfx`).
      Keep text out of the bottom ~300 px (Instagram UI). Label example content "Example".
    Copy the 16:9 `explainer.mp4` and `poster.png` to growthway-platform `public/projects/media/<id>.mp4` / `<id>.jpg`
    (jpg via ffmpeg) and add `video: { src, poster, length }` to the project. Queue the vertical one as a reel
    (`kind = 'reel'`, `category = 'project'`, after-school slot, on a different day from the carousel).
    **Until the Jan. 4, 2027 review** (BRIEF.md, "Instagram reset"): don't queue the vertical; one Instagram post a day
    is the cap and the project carousel already uses that day. Keep the vertical on the lesson page and in `social`.
11. Copy the out folder and spec to `social` under `projects/<date>-<id>/`, and list the project in the brief.
