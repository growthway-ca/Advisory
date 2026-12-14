// War room edge function. The page drives it one seat-turn at a time so each model call gets its own time budget:
//   status                          -> which seats have a model
//   create {goal, seed, platforms}  -> new session with its evidence pack
//   turn {session_id, step, seat}   -> starts one seat's turn in the background; the page polls warroom_turns
//   finish {session_id}             -> stores the final package on the session
//   send {session_id}               -> queues the Bluesky version as a PENDING post (Matt still approves it)
// Admin only. Nothing here approves or publishes anything.
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2.45.4";
import * as core from "./core.js";
import { CALL, hasKey, CLAUDE_MODEL, GEMINI_MODEL } from "./providers.ts";

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const admin = (): SupabaseClient => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function isAdmin(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return false;
  const user = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data } = await user.rpc("is_admin");
  return data === true;
}

const PROVIDER_KEY: Record<string, () => boolean> = { claude: hasKey.claude, openai: hasKey.openai, gemini: hasKey.gemini };
function available(): string[] {
  return core.SEAT_IDS.filter((s) => PROVIDER_KEY[core.SEATS[s].provider]());
}
const MAX_TOKENS: Record<string, number> = { pitch: 12000, critique: 12000, revise: 12000, vote: 4000, produce: 20000, signoff: 6000, final: 20000 };

async function evidence(db: SupabaseClient) {
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const { data: accts } = await db.from("ig_accounts").select("id,handle,platform").in("handle", ["parreira.ca", "mattparreira.bsky.social"]);
  const ids = (accts ?? []).map((a) => a.id);
  const plat = Object.fromEntries((accts ?? []).map((a) => [a.id, a.platform]));
  const { data: own } = ids.length
    ? await db.from("post_stats").select("account_id,kind,format,hook,title,views,likes,saves,shares,comments,published_at").in("account_id", ids).gte("published_at", since).limit(200)
    : { data: [] };
  const { data: comps } = await db.from("comp_media").select("caption,permalink,view_count,outlier,posted_at,comp_accounts(username)").gte("posted_at", since).not("outlier", "is", null).order("outlier", { ascending: false }).limit(10);
  const { data: past } = await db.from("warroom_sessions").select("result").eq("status", "done").order("created_at", { ascending: false }).limit(5);
  return core.evidenceText({
    own: (own ?? []).map((p: any) => ({ ...p, platform: plat[p.account_id] })),
    comps: (comps ?? []).map((c: any) => ({ ...c, username: c.comp_accounts?.username ?? "?" })),
    past: (past ?? []).map((p: any) => p.result?.title).filter(Boolean),
  });
}

async function runTurn(db: SupabaseClient, session: any, step: string, seat: string, live: string[]) {
  const started = Date.now();
  try {
    const [{ data: turns }, { data: house }] = await Promise.all([
      db.from("warroom_turns").select("step,seat,data,status").eq("session_id", session.id).eq("status", "done").order("id"),
      db.from("warroom_docs").select("body").eq("key", "house").maybeSingle(),
    ]);
    const done = (turns ?? []) as any[];
    // Matt's own idea goes on the table as H1 alongside the pitches.
    if (session.seed) {
      const p = done.find((t) => t.step === "pitch");
      if (p) done.unshift({ step: "pitch", seat: "host", status: "done", data: { ideas: [core.seedIdea(session.seed)] } });
    }
    const provider = core.SEATS[seat].provider as keyof typeof CALL;
    const search = core.SEARCH_STEPS.has(step);
    const ctx = { goal: session.goal, seed: session.seed, platforms: session.platforms, house: house?.body ?? "", evidence: session.evidence, turns: done, search, available: live };
    const { system, user } = core.buildPrompt(step, seat, ctx);
    const reply = await CALL[provider](system, user, { search, effort: core.EFFORT[step as keyof typeof core.EFFORT] ?? "medium", maxTokens: MAX_TOKENS[step] ?? 8000 });
    const data = core.finishTurn(step, seat, core.parseReply(reply.text));
    await db.from("warroom_turns").update({
      status: "done", model: reply.model, quip: data.quip, content: reply.text, data, sources: reply.sources,
      tokens_in: reply.tokens_in, tokens_out: reply.tokens_out, cost_usd: reply.cost_usd, finished_at: new Date().toISOString(),
    }).eq("session_id", session.id).eq("step", step).eq("seat", seat);
  } catch (e) {
    await db.from("warroom_turns").update({ status: "failed", error: String((e as Error)?.message ?? e).slice(0, 800), finished_at: new Date().toISOString() })
      .eq("session_id", session.id).eq("step", step).eq("seat", seat);
  }
  // Keep the session's running cost and step current.
  const { data: costs } = await db.from("warroom_turns").select("cost_usd").eq("session_id", session.id);
  const cost = (costs ?? []).reduce((a: number, r: any) => a + Number(r.cost_usd ?? 0), 0);
  await db.from("warroom_sessions").update({ cost_usd: cost, step }).eq("id", session.id);
  console.log(`warroom ${session.id} ${step}/${seat} in ${Math.round((Date.now() - started) / 1000)}s`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!(await isAdmin(req))) return json({ error: "Admins only" }, 401);
  const db = admin();
  const body = await req.json().catch(() => ({}));
  const live = available();

  if (body.action === "status") {
    return json({
      seats: core.SEAT_IDS.map((s) => ({ seat: s, name: core.SEATS[s].name, provider: core.SEATS[s].provider, ready: live.includes(s) })),
      models: { claude: CLAUDE_MODEL(), gemini: GEMINI_MODEL(), openai: Deno.env.get("OPENAI_MODEL") || "newest GPT the key can use" },
      steps: core.STEPS,
    });
  }

  if (body.action === "create") {
    const goal = String(body.goal ?? "").trim();
    if (!goal) return json({ error: "Give the room a goal" }, 400);
    if (!live.length) return json({ error: "No seat has a model yet: add at least one API key as an Edge Function secret" }, 400);
    const ev = await evidence(db);
    const { data, error } = await db.from("warroom_sessions").insert({
      goal, seed: String(body.seed ?? "").trim() || null,
      platforms: Array.isArray(body.platforms) && body.platforms.length ? body.platforms : undefined,
      seats: Object.fromEntries(core.SEAT_IDS.map((s) => [s, live.includes(s) ? core.SEATS[s].provider : null])),
      evidence: ev, status: "running", step: "brief",
    }).select().single();
    if (error) return json({ error: error.message }, 500);
    return json({ session: data });
  }

  if (body.action === "turn") {
    const { session_id, step, seat } = body;
    if (!core.STEP_IDS.includes(step)) return json({ error: "Unknown step" }, 400);
    if (!core.seatsFor(step, live).includes(seat)) return json({ error: `${seat} doesn't take part in ${step}` }, 400);
    const { data: session } = await db.from("warroom_sessions").select("*").eq("id", session_id).single();
    if (!session) return json({ error: "No such session" }, 404);
    await db.from("warroom_turns").delete().eq("session_id", session_id).eq("step", step).eq("seat", seat);
    const model = core.SEATS[seat].provider;
    await db.from("warroom_turns").insert({ session_id, step, seat, model, status: "running" });
    EdgeRuntime.waitUntil(runTurn(db, session, step, seat, live));
    return json({ started: true });
  }

  if (body.action === "finish") {
    const { data: turns } = await db.from("warroom_turns").select("step,seat,data").eq("session_id", body.session_id).eq("status", "done");
    const { data: sess } = await db.from("warroom_sessions").select("seed").eq("id", body.session_id).single();
    const all: any[] = [...(turns ?? [])];
    if (sess?.seed) all.unshift({ step: "pitch", seat: "host", data: { ideas: [core.seedIdea(sess.seed)] } });
    const pkg = core.lastPackage(all);
    const ranking = core.tally(all);
    if (!pkg) return json({ error: "No package yet" }, 400);
    await db.from("warroom_sessions").update({ status: "done", step: "done", result: { ...pkg, ranking } }).eq("id", body.session_id);
    return json({ ok: true });
  }

  if (body.action === "send") {
    const { data: s } = await db.from("warroom_sessions").select("id,result").eq("id", body.session_id).single();
    const text = String(s?.result?.bluesky_post ?? "").trim();
    if (!text) return json({ error: "This package has no Bluesky version" }, 400);
    if ([...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)].length > 300) return json({ error: "The Bluesky version is over 300 characters; trim it first" }, 400);
    if (/\[VERIFY/i.test(text)) return json({ error: "The Bluesky version still has a [VERIFY] in it" }, 400);
    const { data: acct } = await db.from("ig_accounts").select("id").eq("platform", "bluesky").eq("handle", "mattparreira.bsky.social").single();
    const source = `warroom:${s!.id}`;
    const { data: dup } = await db.from("posts").select("id").eq("source", source).limit(1);
    if (dup?.length) return json({ error: "Already in the queue" }, 409);
    const { error } = await db.from("posts").insert({ account_id: acct!.id, kind: "text", title: s!.result.title, caption: text, source, status: "pending", format: "warroom", hook: s!.result.hook ?? null });
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true });
  }

  return json({ error: "Unknown action" }, 400);
});
