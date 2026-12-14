# Format lab: parreira.ca without a camera crew

Started December 14, 2026. The constraint, in Matt's words: two young kids, winter, back to full-time work, one phone,
no second shooter. No walking Dunlop Street with a mini mic going into businesses. The goal stays the same: show the
most interesting people in Canada building, buying and keeping small businesses.

So the rule for every format here: **Matt films at home in under 15 minutes, or doesn't film at all.** The guests do
the talking from wherever they are, on their own phone, on their own time.

## What the research does and doesn't say

The public writing on 2026 short-form formats is thin and mostly vendor blogs, so treat any numbers as directional.
The one point most of it agrees on: talking heads still work, but the accounts that grow keep coming back to a few
repeatable formats that aren't talking heads. Those are hands-only shots, screen recordings, point-of-view shots and
voiceover over pictures. Long vertical "mini-documentaries" of 90 seconds to 3 minutes are also showing up.

What's missing: no source names reliable emerging creators to learn from, and I won't make any up. **Best input from
Matt:** save 10 to 15 reels from any niche (cooking, finance, design, parenting, sport) whose *format* you'd steal,
in one Instagram collection, and send the links or screenshots. I'll take each one apart (hook, shot, pace, text,
structure) and map it onto a parreira.ca episode.

## The formats

Each one has its cost to Matt, what it's borrowed from, and a first episode.

### 1. One question, one voice memo ✅ built
- **Matt's cost:** one DM. No filming.
- **Borrowed from:** podcast clips and voice-note culture: a real voice saying something unpolished beats a polished
  narrator.
- **How it works:** Matt asks an owner one question. They answer in a 30–60 second voice memo on their phone and
  send a photo of their place (not of themselves, unless they want to). `node reels/memo.mjs <folder>` turns it into
  a reel:
  1. a yellow question card;
  2. their photo, name and town, with captions timed to their voice and a playing waveform;
  3. the line worth keeping on a dark card, with an invite to send a memo.
- **Why it fits the goal:** it features the people, not Matt, and every memo that arrives is the next post.
- **Series:** weekly, same question to different owners across the country ("What's the hardest part of running a
  business here?"), then a carousel of the best lines once there are six.
- **Sample:** `content/memos/sample-cafe/` (fictional owner, AI voice, clearly labelled; never post it).

### 2. The kitchen table (overhead hands)
- **Matt's cost:** 10 minutes after bedtime.
- **Borrowed from:** recipe accounts that only show hands, and stationery and journaling creators.
- **Shot:** the phone face down over the kitchen table, held by a cheap overhead mount or two stacks of books and a
  ruler. Only Matt's hands. He moves index cards, receipts, coins and a paper map to show how a business works,
  then adds a voiceover afterward (or none, with the text on the cards).
- **First episode:** "A snow-removal business on 12 index cards": one card per contract, spread across a paper map,
  coins for the trucks.
- **What I build:** card layouts to print, a shot list, captions.

### 3. Screen walk
- **Matt's cost:** 15 minutes at the laptop.
- **Borrowed from:** finance and tech explainers.
- **Shot:** a screen recording with a voiceover, moving through something real: a public business-for-sale listing
  (with no identifying details), a map of how far a rural business is from its nearest supplier, or a spreadsheet of
  a route.
- **First episode:** the distance problem. Draw the delivery area of a small-town business on a map.
- **Check:** follow each map provider's attribution rules.

### 4. Green screen over the evidence
- **Matt's cost:** 10 minutes, phone on the counter.
- **Borrowed from:** commentary and news-explainer creators.
- **Shot:** Matt small in the bottom corner (the green-screen tool in Instagram's Edits app) over the thing he's
  talking about: a StatCan chart, an owner's photo or a news headline. The evidence fills the frame, not his face.
- **First episode:** a Canadian-business news story from the daily brief, the same day.

### 5. The object
- **Matt's cost:** none. The guest sends photos.
- **Borrowed from:** museum and "history of an object" accounts.
- **How:** an owner photographs one object that tells their business's story: the first cheque, the oldest key, the
  handwritten price list, the tool the founder used. They answer one voice memo about it.
- **Output:** a carousel in the editorial engine, or a reel with format 1's audio.
- **Series name idea:** "What's on the wall."

### 6. Winter walk (point of view, no face)
- **Matt's cost:** a walk he's already taking.
- **Borrowed from:** city-walk and ambient channels.
- **Shot:** the phone at chest height, walking his own street at dusk in the snow, storefronts from the sidewalk only.
  Don't go inside, don't film staff or customers' faces, and don't name a business unless it agreed. The voiceover
  is recorded later at home.
- **First episode:** "Who's behind the counter in ten years?", the main-street post as a reel.

### 7. Stitch and remix other Canadian owners
- **Matt's cost:** 5 minutes.
- **Borrowed from:** reaction and duet culture.
- **How:** owners already post about their businesses. Where remixing is turned on, add the "second question" to
  their video, credit them, and send them a note first.
- **Why:** it reaches their audience and puts them in the spotlight. It's the remote version of walking into their
  shop.

### 8. The 20-second desk segment
- **Matt's cost:** one take at 6 a.m. with coffee.
- **Borrowed from:** creators who build a recurring segment more than a persona.
- **Shot:** the one talking-head format that stays, kept short and named. "One business I'd buy this week," always
  the same opening line, under 20 seconds, captions burned in, the editorial engine's slide as the cover. People
  follow a segment more than a face.

### Built later, if the numbers say so
- **Text thread:** a real DM exchange with an owner, posted with their permission, as animated message bubbles.
- **Map story:** an animated map of how far a Canadian business is from its customers or suppliers, from OpenStreetMap
  with attribution.

## Asking an owner for a voice memo

Paste-ready DM; adjust the question.

> Hi [name], I'm putting together a series about the people running businesses in Canada. Would you answer one
> question in a voice memo, 30 to 60 seconds, recorded on your phone wherever you are?
>
> **What's the hardest part of running a business here, and what have you done about it?**
>
> If you send a photo of your place too (no faces needed), I'll turn it into a short video with your name, business
> and town, and send it to you before anything goes up. You can say no to it at that point, no hard feelings.

Record their yes in `memo.json` as `"consent"` (for example "DM, Jan 6, 2027, approved final cut Jan 8"). The build
refuses a real memo without it.

## Rules for every format
- Real people only with their consent, and they see the cut before it posts.
- Their words are quotes: correct `words.json` against the audio, and don't trim a memo in a way that changes what
  they meant.
- No faces of staff, customers or kids without permission. Matt's kids stay out of frame.
- Same content rules as everything else: no invented stats or stories, vendor-agnostic, no politics, nothing about
  VFC, ISED or the succession contract.

## The four-week experiment

| Week | Try | Measure |
| --- | --- | --- |
| 1 (Jan 4) | Send 5 voice-memo DMs. Post the first kitchen-table reel. | Replies to the DMs. Reel saves and shares. |
| 2 | First real voice memo. One green-screen news reel from the brief. | Watch-through rate, shares, new followers. |
| 3 | Second voice memo. One winter walk. | The same, plus comments from owners. |
| 4 | Third voice memo. The 20-second desk segment. | The same. Keep the two best formats, drop the rest. |

On Instagram, saves and shares beat likes. Compare each format against the editorial carousels already queued,
not against nothing.
