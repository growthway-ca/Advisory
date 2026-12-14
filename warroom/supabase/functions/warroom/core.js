// War room core: seats, steps, prompts, parsing and tallying. No I/O here, so it runs in Deno (the edge function)
// and in Node (warroom/test/local-run.mjs). The caller supplies the model call.

export const SEATS = {
  scout: {
    name: "Scout",
    provider: "gemini",
    role:
      "You are the Scout and the audience skeptic. You search what is working right now on Instagram Reels and LinkedIn " +
      "for small-business, money-explainer and Canadian creators, and in other niches whose formats could transfer. " +
      "You speak for the person scrolling at 9 p.m.: would they stop, would they finish, would they send it to someone? " +
      "Name real creators and posts only when your search found them, with the link.",
  },
  strategist: {
    name: "Strategist",
    provider: "openai",
    role:
      "You are the Strategist and hook writer. You think in series, positioning and platform fit, and you obsess over " +
      "the first three seconds and the turn: the moment the viewer learns something they did not expect. You are " +
      "allergic to ideas whose ending a viewer can guess from the title.",
  },
  producer: {
    name: "Producer",
    provider: "claude",
    role:
      "You are the Producer and fact-checker. You ask whether Matt can actually film this at home on his phone this week " +
      "inside the time budget, and whether every number and claim is sourced or marked [VERIFY]. You write the final " +
      "package, and you cut anything that would embarrass Matt if a viewer checked it.",
  },
};
export const SEAT_IDS = Object.keys(SEATS);
const LETTER = { scout: "S", strategist: "T", producer: "P" };

export const STEPS = [
  { id: "pitch", name: "Blind pitches", blurb: "Each seat pitches three ideas without seeing the others." },
  { id: "critique", name: "Cross-examination", blurb: "Each seat scores everyone else's ideas against the checks." },
  { id: "revise", name: "Revise or kill", blurb: "Each seat fixes or kills its own ideas after the critique." },
  { id: "vote", name: "Vote", blurb: "Ranked vote; nobody may rank their own idea first." },
  { id: "produce", name: "Produce", blurb: "The producer writes the full package for the winner." },
  { id: "signoff", name: "Sign-off", blurb: "The other two seats try to break the package." },
  { id: "final", name: "Final cut", blurb: "The producer fixes what the sign-off found." },
];
export const STEP_IDS = STEPS.map((s) => s.id);

// The checks every idea is scored on, 0 to 2 each.
export const CHECKS = {
  hook: "Hook: would a stranger stop scrolling in the first 3 seconds? (0 no, 1 maybe, 2 yes)",
  not_obvious:
    "Not obvious: write down what a viewer would guess the ending is from the hook alone. 0 if the real ending matches " +
    "that guess, 1 if it adds a detail, 2 if it turns the guess around.",
  specific: "Specific to Matt: could only Matt (building, buying and keeping Canadian businesses) make this? (0-2)",
  canadian: "Canadian: does it carry the proud Canadian business angle naturally, not as a sticker? (0-2)",
  filmable: "Filmable: phone only, at home, kids off camera, inside the time budget? (0 no, 2 easily)",
  facts: "Facts: is every number and claim sourced, Matt's own, or marked [VERIFY]? (0 invented, 2 clean)",
};
export const MAX_SCORE = Object.keys(CHECKS).length * 2;

// Which seats take part in a step, given the seats that have a model.
export function seatsFor(step, available) {
  const live = SEAT_IDS.filter((s) => available.includes(s));
  if (step === "produce" || step === "final") return [producerSeat(live)].filter(Boolean);
  if (step === "signoff") { const p = producerSeat(live); return live.filter((s) => s !== p); }
  return live;
}
export function producerSeat(live) {
  return ["producer", "strategist", "scout"].find((s) => live.includes(s));
}
// Which steps need web search (only where the seat's provider can do it).
export const SEARCH_STEPS = new Set(["pitch", "critique", "produce", "final"]);
// Thinking effort per step for providers that take one.
export const EFFORT = { pitch: "medium", critique: "medium", revise: "medium", vote: "low", produce: "high", signoff: "medium", final: "medium" };

const JSON_RULE =
  "Reply with one JSON object in a ```json code block and nothing after it. Strings only where text is asked for; " +
  "no comments inside the JSON. Always include \"quip\": one short, in-character line (under 60 characters) that you " +
  "would say out loud at the table, plain words, no emoji.";

function ideaText(i) {
  const ev = (i.evidence ?? []).map((e) => `    - ${e.claim} (${e.source ?? "no source"})`).join("\n");
  return [
    `[${i.id}] ${i.title}${i.status === "killed" ? " (KILLED)" : ""}`,
    `  Format: ${i.format ?? ""} · Platform: ${i.platform ?? ""} · Filming: ${i.filming ?? ""}`,
    `  Hook (first 3 s): ${i.hook ?? ""}`,
    `  Premise: ${i.premise ?? ""}`,
    `  The turn: ${i.turn ?? ""}`,
    `  Ending: ${i.ending ?? ""}`,
    `  Viewer's likely guess: ${i.predicted_guess ?? ""}`,
    `  Why it works: ${i.why_it_works ?? ""}`,
    ev ? `  Evidence:\n${ev}` : "",
    i.change_note ? `  Change after critique: ${i.change_note}` : "",
  ].filter(Boolean).join("\n");
}

const IDEA_SHAPE = `{
  "title": "...", "format": "one of the house formats or a new one you name", "platform": "instagram | linkedin | bluesky | all",
  "hook": "the exact first line or first 3 seconds", "premise": "2-3 sentences",
  "turn": "the thing the viewer does not see coming", "ending": "the last line",
  "predicted_guess": "what a viewer would guess the ending is from the hook alone",
  "why_it_works": "tie it to something you found working, with the link in evidence",
  "evidence": [{"claim": "...", "source": "url, 'Matt' for Matt's own facts, or VERIFY"}],
  "filming": "what Matt films and roughly how many minutes"
}`;

// Ideas on the table after a step: pitch ideas, then revisions applied on top.
export function ideasAfter(turns, step) {
  const ideas = new Map();
  for (const t of turns.filter((t) => t.step === "pitch" && t.data)) {
    for (const i of t.data.ideas ?? []) ideas.set(i.id, { ...i });
  }
  if (step === "pitch" || step === "critique") return [...ideas.values()];
  for (const t of turns.filter((t) => t.step === "revise" && t.data)) {
    for (const r of t.data.ideas ?? []) {
      const prev = ideas.get(r.id);
      if (!prev) continue;
      const status = r.action === "killed" ? "killed" : r.action === "defended" ? "defended" : "revised";
      ideas.set(r.id, { ...prev, ...r, id: r.id, seat: prev.seat, status });
    }
  }
  return [...ideas.values()];
}

// Give each pitched idea a stable id (S1, T2, P3; H1 for Matt's seed) and its seat.
export function tagPitch(seat, data) {
  const ideas = (data?.ideas ?? []).slice(0, 3).map((i, n) => ({ ...i, id: `${LETTER[seat]}${n + 1}`, seat }));
  return { ...data, ideas };
}
export function seedIdea(seed) {
  return { id: "H1", seat: "host", title: "Matt's own idea (rough, judge it like the others)", premise: seed, hook: "", turn: "", ending: "", format: "", platform: "" };
}

export function scores(turns) {
  const out = {};
  for (const t of turns.filter((t) => t.step === "critique" && t.data)) {
    for (const r of t.data.reviews ?? []) {
      const c = r.checks ?? {};
      const total = Object.keys(CHECKS).reduce((a, k) => a + (Number(c[k]) || 0), 0);
      (out[r.id] ??= { totals: [], verdicts: [], reviews: [] });
      out[r.id].totals.push(total);
      out[r.id].verdicts.push(r.verdict);
      out[r.id].reviews.push({ by: t.seat, ...r, total });
    }
  }
  for (const v of Object.values(out)) v.avg = v.totals.reduce((a, b) => a + b, 0) / (v.totals.length || 1);
  return out;
}

// Borda count: 3/2/1 points; ties broken by the average critique score.
export function tally(turns) {
  const pts = {}; const sc = scores(turns);
  const alive = new Set(ideasAfter(turns, "vote").filter((i) => i.status !== "killed").map((i) => i.id));
  for (const t of turns.filter((t) => t.step === "vote" && t.data)) {
    (t.data.ranking ?? []).filter((id) => alive.has(id)).slice(0, 3).forEach((id, n) => { pts[id] = (pts[id] ?? 0) + (3 - n); });
  }
  const rows = [...alive].map((id) => ({ id, points: pts[id] ?? 0, score: sc[id]?.avg ?? 0 }));
  rows.sort((a, b) => b.points - a.points || b.score - a.score);
  return rows;
}

export function winner(turns) {
  const t = tally(turns)[0];
  return t ? ideasAfter(turns, "vote").find((i) => i.id === t.id) : null;
}

// Builds the prompt for one seat in one step. ctx = { goal, seed, platforms, house, evidence, turns }.
export function buildPrompt(step, seat, ctx) {
  const s = SEATS[seat];
  const system = [
    `You sit at Matt Parreira's content war room table with two other AI models. ${s.role}`,
    "The other seats are different AI models. Disagree when you disagree; agreement is not the goal, a strong idea is. " +
      "Matt does not want to be the one who has to spot a weak idea, so catch it here.",
    "Never invent facts, numbers, quotes, creators or results. Anything you cannot source is marked [VERIFY: what's needed].",
    "HOUSE BRIEF (Matt's rules, formats and lessons learned):\n" + ctx.house,
  ].join("\n\n");

  const head = [
    `SESSION GOAL: ${ctx.goal}`,
    `PLATFORMS: ${(ctx.platforms ?? []).join(", ")}`,
    "EVIDENCE PACK (Matt's own post performance and competitor outliers, from the poster's database):\n" + (ctx.evidence || "(none yet)"),
  ].join("\n\n");

  const turns = ctx.turns ?? [];
  let task = "";

  if (step === "pitch") {
    task = [
      "STEP 1, BLIND PITCHES. Pitch exactly 3 ideas. You cannot see the other seats' pitches.",
      ctx.search ? "Search first: what is working this month in this space and in adjacent niches. Cite what you found." : "You have no web search this round; lean on the evidence pack and say so.",
      "Each idea must pass the obvious-ending test: fill in predicted_guess honestly, and make the ending different from it.",
      `Shape: {"quip": "...", "ideas": [${IDEA_SHAPE}, ...]}`,
    ].join("\n");
  }

  if (step === "critique") {
    const mine = LETTER[seat];
    const others = ideasAfter(turns, "critique").filter((i) => !i.id.startsWith(mine));
    task = [
      "STEP 2, CROSS-EXAMINATION. Score every idea below that is not yours, including H1 if it is there. Be specific and hard; a kill is useful.",
      "Score like the toughest editor Matt has ever had. Calibration: in a normal batch most ideas land between 5 and 8 out of 12; " +
        "a 2 on any check means you would bet money on it; 11 or 12 should be rare and you must say what makes it exceptional. " +
        "Before scoring not_obvious, write viewer_guess yourself from the hook and title alone, then compare it with the real ending. " +
        "Kill at least one idea unless every one is genuinely strong, and say which one you would cut first.",
      "Checks, 0 to 2 each:\n" + Object.entries(CHECKS).map(([k, v]) => `- ${k}: ${v}`).join("\n"),
      ctx.search ? "Use search to check any claim or 'this format is working' assertion you doubt." : "",
      `Review exactly these ids, one review each: ${others.map((i) => i.id).join(", ")}.`,
      "IDEAS:\n" + others.map(ideaText).join("\n\n"),
      `Shape: {"quip": "...", "reviews": [{"id": "S1", "checks": {"hook": 0, "not_obvious": 0, "specific": 0, "canadian": 0, "filmable": 0, "facts": 0}, "viewer_guess": "what you think a viewer guesses", "verdict": "keep | fix | kill", "biggest_problem": "...", "fix": "the single change that would most improve it"}]}`,
    ].filter(Boolean).join("\n\n");
  }

  if (step === "revise") {
    const sc = scores(turns);
    const own = ideasAfter(turns, "critique").filter((i) => i.seat === seat || (i.id === "H1" && seat === producerSeat(ctx.available ?? SEAT_IDS)));
    const blocks = own.map((i) => {
      const r = (sc[i.id]?.reviews ?? []).map((r) => `  - ${SEATS[r.by]?.name ?? r.by}: ${r.verdict}, ${r.total}/${MAX_SCORE}. Problem: ${r.biggest_problem} Fix: ${r.fix} Viewer guess: ${r.viewer_guess ?? ""}`).join("\n");
      return ideaText(i) + "\n  CRITIQUE:\n" + (r || "  (no reviews)");
    });
    task = [
      "STEP 3, REVISE OR KILL. These are your ideas (H1, if present, is Matt's own idea, which you now own) with the critique.",
      "For each: revise it (fix the biggest problem for real, not cosmetically), defend it unchanged (only with a reason the critics missed), or kill it.",
      "An idea with two or more kill verdicts must be killed or rebuilt around a different turn. Killing a weak idea is a good outcome.",
      blocks.join("\n\n"),
      `Shape: {"quip": "...", "ideas": [{"id": "S1", "action": "revised | defended | killed", "change_note": "what changed and why", ...all idea fields, updated}]}\nIdea fields: ${IDEA_SHAPE}`,
    ].join("\n\n");
  }

  if (step === "vote") {
    const sc = scores(turns);
    const alive = ideasAfter(turns, "vote").filter((i) => i.status !== "killed");
    task = [
      "STEP 4, VOTE. Rank your top 3 of the surviving ideas. You may not rank your own idea first (Matt's H1 counts as nobody's).",
      "Vote for what Matt should actually make next, judged on the checks, not on who wrote it.",
      "SURVIVORS:\n" + alive.map((i) => ideaText(i) + `\n  Critique average: ${(sc[i.id]?.avg ?? 0).toFixed(1)}/${MAX_SCORE}; verdicts: ${(sc[i.id]?.verdicts ?? []).join(", ")}`).join("\n\n"),
      `Shape: {"quip": "...", "ranking": ["T2", "S1", "P3"], "reasons": {"T2": "..."}, "dissent": "what the room might be getting wrong"}`,
    ].join("\n\n");
  }

  if (step === "produce") {
    const w = winner(turns);
    const sc = scores(turns);
    const dissent = turns.filter((t) => t.step === "vote" && t.data?.dissent).map((t) => `- ${SEATS[t.seat].name}: ${t.data.dissent}`).join("\n");
    task = [
      "STEP 5, PRODUCE. The room picked the idea below. Write the full package Matt can film this week.",
      "WINNER:\n" + (w ? ideaText(w) : "(no winner)"),
      "CRITIQUE OF IT:\n" + (sc[w?.id]?.reviews ?? []).map((r) => `- ${SEATS[r.by]?.name}: ${r.biggest_problem} Fix: ${r.fix}`).join("\n"),
      dissent ? "DISSENT FROM THE VOTE:\n" + dissent : "",
      ctx.search ? "Search to source every number you use. Anything unsourced goes in verify and is marked [VERIFY] in the script." : "",
      "Run the obvious-ending check one last time on the finished script.",
      `Shape: {"quip": "...", "package": ${PACKAGE_SHAPE}}`,
    ].filter(Boolean).join("\n\n");
  }

  if (step === "signoff") {
    const pkg = lastPackage(turns);
    task = [
      "STEP 6, SIGN-OFF. Try to break this package before Matt sees it. Check the facts, the hook, the obvious ending, the filming time and the house rules.",
      "Approve only if you would put your name on it. List only problems that matter; no style nits.",
      "PACKAGE:\n" + JSON.stringify(pkg, null, 1),
      `Shape: {"quip": "...", "approve": true, "must_fix": ["..."], "nice_to_have": ["..."]}`,
    ].join("\n\n");
  }

  if (step === "final") {
    const pkg = lastPackage(turns);
    const notes = turns.filter((t) => t.step === "signoff" && t.data).map((t) => `${SEATS[t.seat].name} (${t.data.approve ? "approved" : "did not approve"}):\n` + [...(t.data.must_fix ?? []).map((m) => `  MUST FIX: ${m}`), ...(t.data.nice_to_have ?? []).map((m) => `  nice to have: ${m}`)].join("\n")).join("\n\n");
    task = [
      "STEP 7, FINAL CUT. Fix every must-fix below, or say in fixes why it is wrong. Take nice-to-haves only if they are cheap.",
      "PACKAGE:\n" + JSON.stringify(pkg, null, 1),
      "SIGN-OFF NOTES:\n" + (notes || "(none)"),
      `Shape: {"quip": "...", "fixes": ["what you changed"], "package": ${PACKAGE_SHAPE}}`,
    ].join("\n\n");
  }

  return { system, user: `${head}\n\n${task}\n\n${JSON_RULE}` };
}

const PACKAGE_SHAPE = `{
  "title": "...", "idea_id": "T2", "format": "...", "why_this_won": "2 sentences",
  "hook": "the exact first line",
  "script": [{"t": "0:00", "visual": "what is on screen", "voice": "what Matt says", "on_screen": "text on screen"}],
  "shot_list": ["shot 1 ...", "..."], "props": ["..."], "filming_minutes": 30,
  "ig_caption": "...", "linkedin_post": "...", "bluesky_post": "under 300 characters",
  "obvious_ending_check": {"viewer_guess": "...", "actual_ending": "...", "passes": true},
  "sources": [{"claim": "...", "url": "..."}], "verify": ["[VERIFY: ...]"], "risks": ["..."]
}`;

export function lastPackage(turns) {
  for (const step of ["final", "produce"]) {
    const t = turns.find((t) => t.step === step && t.data?.package);
    if (t) return t.data.package;
  }
  return null;
}

// Lenient JSON: the ```json block, else the outermost braces. Throws if nothing parses.
export function parseReply(text) {
  const s = String(text ?? "");
  const fences = [...s.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)].map((m) => m[1]);
  const cands = [...fences.reverse()];
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a >= 0 && b > a) cands.push(s.slice(a, b + 1));
  for (const c of cands) {
    try { return JSON.parse(c); } catch {}
    try { return JSON.parse(c.replace(/,\s*([}\]])/g, "$1")); } catch {}
  }
  throw new Error("The reply had no readable JSON");
}

// After a seat's reply is parsed: tag pitch ids, add the seed idea, clamp the quip.
export function finishTurn(step, seat, data) {
  let d = data ?? {};
  if (step === "pitch") d = tagPitch(seat, d);
  const q = String(d.quip ?? "").replace(/\s+/g, " ").trim();
  d.quip = q.length <= 90 ? q : q.slice(0, 88).replace(/\s+\S*$/, "") + "…";
  return d;
}

// Evidence pack text from database rows.
export function evidenceText({ own = [], comps = [], past = [] }) {
  const n = (x) => (x == null ? "?" : Number(x).toLocaleString("en-CA"));
  const lines = [];
  if (own.length) {
    const sorted = [...own].sort((a, b) => (b.views ?? b.likes ?? 0) - (a.views ?? a.likes ?? 0));
    const row = (p) => `- [${p.platform}/${p.format ?? p.kind}] "${(p.hook || p.title || "").slice(0, 90)}" views ${n(p.views)}, likes ${n(p.likes)}, saves ${n(p.saves)}, shares ${n(p.shares)}, comments ${n(p.comments)}`;
    lines.push("Matt's best recent posts (last 60 days):", ...sorted.slice(0, 6).map(row));
    if (sorted.length > 8) lines.push("Matt's weakest recent posts:", ...sorted.slice(-4).map(row));
  } else lines.push("Matt's own posts: no published posts with metrics in the last 60 days.");
  if (comps.length) {
    lines.push("", "Competitor outliers on Instagram (views divided by that account's median; higher means it broke out):");
    for (const c of comps) lines.push(`- @${c.username}: ${Number(c.outlier).toFixed(1)}x, ${n(c.view_count)} views. "${String(c.caption ?? "").replace(/\s+/g, " ").slice(0, 140)}" ${c.permalink ?? ""}`);
  }
  if (past.length) lines.push("", "Earlier war room winners (don't repeat them):", ...past.map((p) => `- ${p}`));
  return lines.join("\n");
}

// Claude Opus 5.5 list prices, USD per million tokens. Other providers are shown as tokens only.
export function claudeCost(usage) {
  if (!usage) return 0;
  const inp = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) * 1.25 + (usage.cache_read_input_tokens ?? 0) * 0.05;
  return (inp * 4 + (usage.output_tokens ?? 0) * 20) / 1e6;
}
