// Runs a full war room round locally with Gemini in every seat (the other keys aren't needed), to test the core logic
// and the prompts. NODE_USE_ENV_PROXY=1 node warroom/test/local-run.mjs [out.json]
// Needs GEMINI_API_KEY, or a proxy that adds it. Model: GEMINI_MODEL (default gemini-pro-latest).
import fs from "node:fs";
import * as core from "../supabase/functions/warroom/core.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-pro-latest";
const out = process.argv[2] || "warroom-test.json";
const house = fs.readFileSync(new URL("../house.md", import.meta.url), "utf8");

async function gemini(system, user, search) {
  const body = { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { maxOutputTokens: 20000 } };
  if (search) body.tools = [{ google_search: {} }];
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, { method: "POST", headers: { "x-goog-api-key": process.env.GEMINI_API_KEY || "dummy", "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message ?? r.statusText);
  const c = j.candidates?.[0];
  return { text: (c?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join(""), sources: (c?.groundingMetadata?.groundingChunks ?? []).map((g) => g.web?.title).filter(Boolean) };
}

const session = {
  goal: "Find the next Instagram reel for parreira.ca that Matt can film at home this week, plus its LinkedIn and Bluesky versions.",
  seed: "Why is nobody just a skate sharpener? I paid $10; others charge $8-15; it took 10 minutes; rinks run September to May; almost every sharpener in Barrie is a sports store. The math: about 6 pairs an hour is about $60 an hour, which doesn't pay the bills alone.",
  platforms: ["instagram", "linkedin", "bluesky"],
  evidence: core.evidenceText({ own: [], comps: [], past: [] }),
};
const live = core.SEAT_IDS;
const turns = [];
const log = [];
const t0 = Date.now();
for (const step of core.STEP_IDS) {
  if (step === "final") {
    const so = turns.filter((t) => t.step === "signoff");
    if (so.every((t) => t.data.approve && !(t.data.must_fix ?? []).length)) { console.log("final: skipped, sign-off clean"); continue; }
  }
  const seats = core.seatsFor(step, live);
  const results = await Promise.all(seats.map(async (seat) => {
    const done = [...turns];
    if (session.seed && done.some((t) => t.step === "pitch")) done.unshift({ step: "pitch", seat: "host", data: { ideas: [core.seedIdea(session.seed)] } });
    const { system, user } = core.buildPrompt(step, seat, { ...session, house, turns: done, search: core.SEARCH_STEPS.has(step), available: live });
    const s = Date.now();
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const r = await gemini(system, user, core.SEARCH_STEPS.has(step));
        const data = core.finishTurn(step, seat, core.parseReply(r.text));
        return { step, seat, data, sources: r.sources, secs: Math.round((Date.now() - s) / 1000), promptChars: system.length + user.length };
      } catch (e) { if (attempt === 2) return { step, seat, error: e.message }; }
    }
  }));
  for (const r of results) {
    if (r.error) { console.log(`${step}/${r.seat}: FAILED ${r.error}`); continue; }
    turns.push(r); log.push(r);
    console.log(`${step}/${r.seat} (${r.secs}s, prompt ${r.promptChars} chars): "${r.data.quip}"`);
  }
  if (step === "critique") {
    const sc = core.scores(turns);
    for (const [id, v] of Object.entries(sc).sort()) console.log(`  ${id}: avg ${v.avg.toFixed(1)}/${core.MAX_SCORE} ${v.verdicts.join(",")}`);
  }
  if (step === "revise") for (const i of core.ideasAfter(turns, "vote")) console.log(`  ${i.id} ${i.status ?? "pitched"}: ${i.title}`);
  if (step === "vote") console.log("  tally:", JSON.stringify(core.tally(turns)));
}
const pkg = core.lastPackage(turns);
fs.writeFileSync(out, JSON.stringify({ session, turns: log, package: pkg, tally: core.tally(turns) }, null, 1));
console.log(`\nDone in ${Math.round((Date.now() - t0) / 1000)}s. Winner: ${pkg?.title}\nHook: ${pkg?.hook}\nObvious-ending check: ${JSON.stringify(pkg?.obvious_ending_check)}`);
