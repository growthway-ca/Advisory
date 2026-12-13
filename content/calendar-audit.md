# Audit: the 90-day calendar (Dec 14, 2026 to Mar 12, 2027)

ChatGPT's workbook has 39 drafts, Monday/Wednesday/Friday, across Reel, Carousel and Question card, with a Results sheet. This note covers what to keep, what to fix and how the poster changes the plan. The templates that come out of it are in `reels/studio.mjs`. How to use them is in `reels/STUDIO.md`.

## Verdict

The writing is the best part. The scenes are concrete and local: the battered bakery bench, "Call Rob", the dryer with a week left, size 3 skates. They sound like you, and they're the right raw material. The structure around them is the weak part. Every post has the same shape, the covers are titles rather than hooks, the three platforms get the same words, and two pillars are missing. The calendar also ignores the nine-post plan and the assets you've already built. Keep the scenes. Rebuild the frame.

## What's working

- **Specific, physical scenes.** Nearly every post opens on an object or a moment, not a claim. Keep that rule.
- **The "first test" habit.** "Count successful matches before building anything online" and "Track driving, setup and time on the ladder" are cheap, practical experiments. That's the most saveable thing in the calendar. The Field Test template is built around it.
- **Seasonality.** Holiday hours in December, skates in January, snow days, the September rush. Timely without chasing news.
- **Local without being parochial.** Barrie and Simcoe County examples, national ideas.

## What to fix

### 1. Hold the succession posts until you've talked to VFC (must fix)

The first three weeks are mostly Last Owner: "Who owns it next?" (Dec 14), "A profitable shop can close" (Dec 18), "Holiday hours" (Dec 21), "A name on the van" (Jan 1). The Dec 18 LinkedIn copy goes further: "If you work at a chamber, college or economic development office, who's the first person a retiring owner in your community can call?" That speaks directly to the partners you'll recruit for the ISED platform from January 4. It's flag 1 in `plan-first-nine.md`. Publish Build posts until the conversation with Kelsey, then switch on Last Owner.

### 2. The covers are titles, not hooks

"The quiet win", "The familiar detail", "An hour to spare", "The route map", "The machine whisperer". On a phone they read as chapter names. A cover has to make someone stop, which means tension, a number or a choice. Same scenes, sharper covers:

| Calendar cover | Rewrite |
| --- | --- |
| The voicemail test | Call your favourite shop on Dec. 23. Who picks up? |
| The route map | Two window cleaners. 100 customers each. Which would you buy? |
| The repair notebook | I'd skip the books and ask for this notebook. |
| The machine whisperer | The owner can hear which dryer is about to die. Can you? |
| The quiet win | The best sign a business will outlive its owner. |
| Buy the barbershop? | Do you book the shop, or the barber? |

### 3. Every post ends in a question (39 of 39)

Questions are a good default, but asking one every time trains people to scroll past it. It's also the weakest call to action on Instagram: a comment is a high bar, while a save or a send is a low one, and Instagram has said publicly that sends weigh heavily in how far a post travels. Mix the endings:

- **Vote:** "A or B? One letter is enough." The cheapest possible comment. Used by the Compare template.
- **Save:** "Save this for the next business you walk through." Built into the Field Test checklist slide.
- **Send:** "Send this to the person who keeps saying they'd open a laundromat."
- **No ask:** a closing line that just lands. Roughly one post in four.

### 4. The three platforms get the same words

In most rows, the Instagram caption is the LinkedIn post with a line cut. Bluesky is the LinkedIn post again. Nine cells say "Use pin 0X in Start-here.txt", a file that wasn't included, so posts 1 to 3 have no Instagram or Bluesky copy at all. Each platform needs its own job:

- **Instagram:** the slides carry the idea. The caption opens with one line that isn't on the cover, gives one extra detail, then the ask. 60 to 120 words, plus 3 to 5 hashtags.
- **LinkedIn:** written for owners, advisors and economic development people. Lead with the lesson. The slides go up as a PDF document post.
- **Bluesky:** one sharp thought under 300 characters, conversational, with the image attached when it helps. Not a cut-down LinkedIn post.

The template builder makes these three separate fields, so one can't be copied into another by accident.

### 5. Two pillars are missing, one is overweight

My rough sort of the 39 topics against your mix:

| Pillar | Target | Calendar |
| --- | --- | --- |
| I'd Build That | 25% | about 25% |
| I'd Buy That | 25% | about 30% |
| The Last Owner | 20% | about 35% |
| Quiet Market | 20% | **0** |
| Field Notes | 10% | about 5% |

Quiet Market (the data and research pillar) is the one that earns saves and shares from the advisors and economic development people you want. It also gives you stat posts, which need a real source (CFIB, Statistics Canada, BDC). Swap about eight Last Owner and Buy posts for Quiet Market editorials. The `editorial.mjs` stat slide already refuses to publish a number without a source.

### 6. You're in none of them

The goal was one post in three showing you. The calendar has zero: every Reel is a "Reel" with no footage behind it. Make one Monday a week a talking head. The "If I was…" scripts already on the `social` branch (HVAC company, Ontario university, B.C. premier) and posts 1, 5 and 8 of the nine-post plan are ready to film. The other Mondays use the kinetic-type reel template, which needs no footage.

### 7. It ignores what's already built

Maison Lave, Nordic Fix, Parlour Guild, post 3 ("Who takes over when the owner retires?") and the HVAC render are finished or nearly finished. The calendar repeats some of their ideas (laundromat, barbershop) without using them. Slot the built pieces in first. They're free weeks.

### 8. Dates

- **Fri Dec 25 and Fri Jan 1:** skip both, or schedule something that doesn't need replies. Nobody's answering a business question on Christmas morning, and a post that gets nothing in its first hour tends to stay there.
- **Dec 21 to Jan 3:** light. One post a week is enough.
- **Mon Jan 4** is your first day back. Don't make it a launch day for anything that needs you to reply all morning.

### 9. The Results sheet

- **Drop the "VFC referrals" column.** Tracking VFC business through a personal account blurs exactly the line the "Views my own" bio is meant to hold. If a lead belongs to VFC, it goes through VFC.
- **Add "Sends" and "Profile visits".** For a new account, they predict growth better than likes. The poster's Posted tab already pulls views, likes, saves and shares for each post.

### 10. Small things

- "A neighbour texts 'Call Rob'" (Jan 1) reads as a real story. Anything that sounds real gets a line saying it's hypothetical or a composite (flag 3 in the plan).
- "Do you book a shop or a person?" and "Which list would you want?" are the two best posts in the calendar. Both are choices, which is why. Use the format more.
- The Feb 8 "campus challenge" (buy or build, aimed at students) sits close to VFC's student programs. Run it past Chris or hold it.

## The poster: what has to happen before anything queues

I read the Growthway Poster (growthway-poster.netlify.app) and its database, without changing anything:

- **parreira.ca isn't connected.** The Instagram accounts in the poster are growthway.ca, housingdata and pitchnlocal. Connect @parreira.ca under Accounts → Connect Instagram before anything can be queued for it.
- **LinkedIn isn't connected for any account.** The poster supports LinkedIn text and PDF document posts. Connect your personal profile under Accounts → Connect LinkedIn. It needs reconnecting every 60 days, and the poster warns you a week before.
- **Bluesky is shared.** mattparreira.bsky.social already gets the Growthway daily brief's Bluesky set (five posts waiting for review right now). Adding three Parreira posts a week on top of that is a lot of voices for one account. Pick a lane: either the Parreira posts replace part of the daily set, or they go on a separate handle.
- **No single-image Instagram posts.** The poster takes Reels and carousels of 2 to 12 slides. A question card can't be one image, so the template makes it two: the question, then your answer. That turns out better anyway: the swipe is the hook.
- **No Instagram music.** Reels posted through the API can't use Instagram's music library. The kinetic reels are built to work silently (most people watch on mute), with the text doing the work.
- **Volume isn't working on its own.** Across the posts in the poster's stats, the Instagram accounts average roughly 6 to 37 views a post, with likes and saves near zero. That's a small, early sample, but it's a signal: posting a lot hasn't carried those accounts. For parreira.ca, three strong posts a week beat five average ones.

Nothing goes into the poster's queue until you say so. When it does, posts land as "Needs review", and you approve each one in the dashboard.

## Revised shape for the 13 weeks

| Day | Format | Template |
| --- | --- | --- |
| Monday | Reel. Alternate a talking head (you) with a kinetic-type reel | `reel` |
| Wednesday | Carousel. Either a Field Test ("I'd test it") or a Compare ("Which would you buy?") | `fieldtest` / `compare` |
| Friday | Question card (ask + my answer), or a Quiet Market editorial | `question` / `editorial.mjs` |

Series names help people recognise a post before they read it: **I'd test it** (Build), **Which would you buy?** (Buy), **The handover** (Last Owner), **Quiet Market** (research). They appear as the small line above the cover headline. They're not shouty labels.

### Weeks 1 to 3, re-sequenced

| Date | Was | Now |
| --- | --- | --- |
| Mon Dec 14 | Who owns it next? (Last Owner) | **Maison Lave** reel (built), or the laundromat kinetic reel |
| Wed Dec 16 | Your first business (barbershop) | **Do you book the shop, or the barber?** Compare carousel |
| Fri Dec 18 | A profitable shop can close | **Hold** until after the VFC conversation. Use the skate exchange as a question card |
| Mon Dec 21 | Holiday hours | Nordic Fix reel (built) |
| Wed Dec 23 | What would you keep? | Keep: the bakery bench, as a question card |
| Fri Dec 25 | Year-end question | **Skip** |
| Mon Dec 28 | One street first | Keep: "Yellow van" kinetic reel |
| Wed Dec 30 | What would you inherit? | **Two window cleaners. 100 customers each.** Compare carousel |
| Fri Jan 1 | A name on the van | **Skip**. Move it to February, after the VFC conversation |

From January 4, run the rest of the calendar through the templates. Make one Monday in two a talking head, and swap about eight Last Owner and Buy posts for Quiet Market editorials once you have the sources.
