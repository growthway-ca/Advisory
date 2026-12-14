// Turns a local test run into page/demo.json, the recording the page replays at ?demo.
// node warroom/test/make-demo.mjs run.json
import fs from "node:fs";
const run = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const demo = {
  note: "A recorded test round with Gemini standing in for all three seats. Not real output from ChatGPT or Claude.",
  session: { id: "demo", ...run.session, seats: { scout: "gemini", strategist: "gemini", producer: "gemini" } },
  turns: run.turns.map((t) => ({ step: t.step, seat: t.seat, model: "gemini (demo)", quip: t.data.quip, data: t.data, sources: [] })),
  package: run.package,
};
fs.writeFileSync(new URL("../page/demo.json", import.meta.url), JSON.stringify(demo));
console.log(`demo.json: ${demo.turns.length} turns, winner "${demo.package?.title}"`);
