// One function per provider: call(system, user, opts) -> { text, model, sources, tokens_in, tokens_out, cost_usd }.
// Keys are Edge Function secrets: ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY. A missing key = an empty seat.
import Anthropic from "npm:@anthropic-ai/sdk@1.20.0";
import { claudeCost } from "./core.js";

export type Reply = { text: string; model: string; sources: { url: string; title?: string }[]; tokens_in: number; tokens_out: number; cost_usd: number | null };
export type Opts = { search: boolean; effort: string; maxTokens: number };

const env = (k: string) => Deno.env.get(k) ?? "";
export const hasKey = { claude: () => !!env("ANTHROPIC_API_KEY"), openai: () => !!env("OPENAI_API_KEY"), gemini: () => !!env("GEMINI_API_KEY") };

// ---------- Claude ----------
// Opus 5.5 with adaptive thinking, streamed. Server-side refusal fallback is on ("default" routing), so a declined
// request is re-run on a fallback model inside the same call instead of leaving the seat empty.
export const CLAUDE_MODEL = () => env("CLAUDE_MODEL") || "claude-opus-5-5";
export async function claude(system: string, user: string, o: Opts): Promise<Reply> {
  const client = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") });
  const messages: any[] = [{ role: "user", content: user }];
  let tin = 0, tout = 0, cost = 0; const sources: Reply["sources"] = []; let text = ""; let model = CLAUDE_MODEL();
  for (let round = 0; round < 4; round++) {
    const stream = client.beta.messages.stream({
      model: CLAUDE_MODEL(),
      max_tokens: o.maxTokens,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: o.effort },
      system,
      messages,
      ...(o.search ? { tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 5 }] } : {}),
    } as any);
    const msg: any = await stream.finalMessage();
    tin += msg.usage?.input_tokens ?? 0; tout += msg.usage?.output_tokens ?? 0; cost += claudeCost(msg.usage);
    model = msg.model ?? model;
    for (const b of msg.content ?? []) {
      if (b.type === "text") {
        text += b.text;
        for (const c of b.citations ?? []) if (c.url) sources.push({ url: c.url, title: c.title });
      }
      if (b.type === "web_search_tool_result" && Array.isArray(b.content)) for (const r of b.content) if (r.url) sources.push({ url: r.url, title: r.title });
    }
    if (msg.stop_reason === "refusal") throw new Error(`Claude declined (${msg.stop_details?.category ?? "no category"})`);
    if (msg.stop_reason !== "pause_turn") break;
    // A long server-tool turn paused: send it back so the server carries on.
    messages.push({ role: "assistant", content: msg.content });
    text = "";
  }
  return { text, model, sources: dedupe(sources), tokens_in: tin, tokens_out: tout, cost_usd: cost };
}

// ---------- OpenAI (Responses API) ----------
let pickedOpenAI = "";
async function openaiModel(): Promise<string> {
  if (env("OPENAI_MODEL")) return env("OPENAI_MODEL");
  if (pickedOpenAI) return pickedOpenAI;
  // No model set: take the newest general GPT model the key can use.
  const r = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${env("OPENAI_API_KEY")}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`OpenAI models: ${j.error?.message ?? r.statusText}`);
  const skip = /mini|nano|audio|realtime|image|search|transcribe|tts|codex|chat|preview|oss|instruct|vision|embedding|moderation|\d{4}-\d{2}-\d{2}/i;
  const ids = (j.data ?? []).map((m: any) => m.id as string).filter((id: string) => /^gpt-\d/.test(id) && !skip.test(id));
  const ver = (id: string) => (id.match(/^gpt-([\d.]+)/)?.[1] ?? "0").split(".").map(Number);
  ids.sort((a: string, b: string) => { const x = ver(a), y = ver(b); return (y[0] - x[0]) || ((y[1] ?? 0) - (x[1] ?? 0)) || (a.length - b.length); });
  pickedOpenAI = ids[0] ?? "gpt-5";
  return pickedOpenAI;
}
export async function openai(system: string, user: string, o: Opts): Promise<Reply> {
  const model = await openaiModel();
  const body: any = { model, instructions: system, input: user, max_output_tokens: o.maxTokens, reasoning: { effort: o.effort === "high" ? "high" : o.effort === "low" ? "low" : "medium" } };
  if (o.search) body.tools = [{ type: "web_search" }];
  let r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${env("OPENAI_API_KEY")}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  let j = await r.json().catch(() => ({}));
  if (!r.ok && /reasoning|tools|web_search/i.test(j.error?.message ?? "")) {
    // Older or non-reasoning models: retry plainly.
    delete body.reasoning; delete body.tools;
    r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${env("OPENAI_API_KEY")}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    j = await r.json().catch(() => ({}));
  }
  if (!r.ok) throw new Error(`OpenAI: ${j.error?.message ?? r.statusText}`);
  let text = ""; const sources: Reply["sources"] = [];
  for (const item of j.output ?? []) {
    if (item.type !== "message") continue;
    for (const c of item.content ?? []) {
      if (c.type === "output_text") { text += c.text; for (const a of c.annotations ?? []) if (a.url) sources.push({ url: a.url, title: a.title }); }
      if (c.type === "refusal") throw new Error(`OpenAI declined: ${c.refusal}`);
    }
  }
  return { text, model: j.model ?? model, sources: dedupe(sources), tokens_in: j.usage?.input_tokens ?? 0, tokens_out: j.usage?.output_tokens ?? 0, cost_usd: null };
}

// ---------- Gemini ----------
export const GEMINI_MODEL = () => env("GEMINI_MODEL") || "gemini-pro-latest";
export async function gemini(system: string, user: string, o: Opts): Promise<Reply> {
  const model = GEMINI_MODEL();
  const body: any = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: { maxOutputTokens: o.maxTokens },
  };
  if (o.search) body.tools = [{ google_search: {} }];
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "x-goog-api-key": env("GEMINI_API_KEY"), "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Gemini: ${j.error?.message ?? r.statusText}`);
  const cand = j.candidates?.[0];
  if (!cand?.content) throw new Error(`Gemini returned nothing (${cand?.finishReason ?? j.promptFeedback?.blockReason ?? "no reason"})`);
  const text = (cand.content.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? "").join("");
  const sources = (cand.groundingMetadata?.groundingChunks ?? []).map((c: any) => c.web).filter(Boolean).map((w: any) => ({ url: w.uri, title: w.title }));
  const u = j.usageMetadata ?? {};
  return { text, model: j.modelVersion ?? model, sources: dedupe(sources), tokens_in: u.promptTokenCount ?? 0, tokens_out: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0), cost_usd: null };
}

function dedupe(s: Reply["sources"]) {
  const seen = new Set<string>();
  return s.filter((x) => x.url && !seen.has(x.url) && seen.add(x.url)).slice(0, 25);
}

export const CALL = { claude, openai, gemini } as const;
