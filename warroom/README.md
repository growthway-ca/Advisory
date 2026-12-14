# Content war room

Three models sit around a table and argue until one idea survives: Gemini (Scout), ChatGPT (Strategist) and Claude
(Producer). They pitch blind, score each other's ideas, revise or kill their own, vote, and the Producer writes the
package, which the other two then try to break. Matt gets the result, not the job of spotting the weak idea.

- **Page:** https://growthway-warroom.netlify.app (Netlify site `growthway-warroom`, deployed from `page/`). Same login
  as the poster dashboard. `?demo` replays a recorded test round without signing in.
- **Backend:** Supabase project "Growthway posting" (`gacwxtcdzmxfvxqrrveb`): edge function `warroom`, tables
  `warroom_sessions`, `warroom_turns`, `warroom_docs`. New tables and a new function only; nothing that posts was changed.

## The round

| Step | Who | What |
| --- | --- | --- |
| Blind pitches | all seats | 3 ideas each, with web search, the obvious-ending guess filled in. Matt's own idea, if given, goes on the board as H1 |
| Cross-examination | all seats | Score every other idea 0–2 on hook, not obvious, specific to Matt, Canadian, filmable at home, facts sourced; keep, fix or kill |
| Revise or kill | all seats | Fix the biggest problem, defend it, or kill it. Two kill verdicts means kill or rebuild. H1 is owned by the Producer |
| Vote | all seats | Ranked top 3; nobody may rank their own idea first. Borda count, ties broken by critique score |
| Produce | Producer | Script, shot list, props, Instagram, LinkedIn and Bluesky versions, sources, `[VERIFY]` list, obvious-ending check |
| Sign-off | the other two | Try to break the package: facts, hook, ending, filming time, house rules |
| Final cut | Producer | Fixes the must-fixes. Skipped when both sign-offs approve with nothing to fix |

The house brief (`house.md`, editable on the page) is what every seat reads first: Matt's constraints, formats, fact
rules and lessons learned, including why the skate-sharpening episode was rejected.

"Put the Bluesky post in the queue" adds it to the poster as **pending**. Matt still approves it in the dashboard. It
refuses a post over 300 characters or one that still has a `[VERIFY]` in it.

## Keys (Matt does this once)

Supabase → project "Growthway posting" → Edge Functions → Secrets. Add:

| Secret | Seat | Where to get it |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Producer (Claude) | console.anthropic.com → API keys |
| `OPENAI_API_KEY` | Strategist (ChatGPT) | platform.openai.com → API keys |
| `GEMINI_API_KEY` | Scout (Gemini) | aistudio.google.com → Get API key |

API keys are billed separately from ChatGPT Plus, Gemini and Claude subscriptions. A seat without a key sits empty and
the round runs with the others (the Producer's job falls to the Strategist, then the Scout).

Optional: `CLAUDE_MODEL` (default `claude-opus-5-5`), `OPENAI_MODEL` (default: the newest general GPT model the key can
use), `GEMINI_MODEL` (default `gemini-pro-latest`).

Claude runs with adaptive thinking, web search and server-side refusal fallback (`fallbacks: "default"`), so if Claude
declines a request it's retried on a fallback model inside the same call.

## Cost

About 18 model calls a round. Claude's spend is shown on the page; ChatGPT and Gemini are shown as tokens. Expect well
under a few dollars a round in total [VERIFY: first real round's cost].

## Files

| File | What |
| --- | --- |
| `supabase/migration.sql` | Tables, admin-only RLS, grants |
| `supabase/functions/warroom/core.js` | Seats, steps, prompts, parsing, scoring, tally. No I/O; shared by the function, the page and the test |
| `supabase/functions/warroom/providers.ts` | Claude (Anthropic SDK), OpenAI (Responses API), Gemini (generateContent with Google Search) |
| `supabase/functions/warroom/index.ts` | `status`, `create`, `turn` (one seat in the background), `finish`, `send` |
| `page/index.html` | The room (an original isometric pixel scene on canvas) and the panel. Run `./sync.sh` before deploying it |
| `test/local-run.mjs` | A full round locally with Gemini in every seat: `NODE_USE_ENV_PROXY=1 node warroom/test/local-run.mjs out.json` |
| `test/make-demo.mjs` | Turns a local run into `page/demo.json` |

Each seat's turn is its own background call (`EdgeRuntime.waitUntil`), and the page polls `warroom_turns`, so a slow
model can't time out the others. A turn silent for 8 minutes is treated as failed and can be retried.

## Test results (Dec 14, 2026, Gemini in all three seats)

- Round 1: the logic ran end to end in under 5 minutes, but the critics scored almost everything 9–12 of 12, and H1
  wasn't reviewed. Fixed with a calibration line in the critique prompt and an explicit list of ids to review.
- Round 2: Matt's original skate idea (H1) was killed by all three seats (7.7 of 12 average), scores spread from 7 to
  11.5, and the winner ("The Snowplow Casino") passed the obvious-ending check. Sign-off made the Producer remove a word
  that implied the snow contractor was breaking rules.
- Not yet tested: the real ChatGPT and Claude seats (no keys in the build environment).
