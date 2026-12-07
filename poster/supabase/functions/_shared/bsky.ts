// Bluesky (AT Protocol) helpers: sign in with an app password, post text with clickable links, hashtags and a link
// card, and read like/repost/reply counts. The app password lives in Vault (set_ig_token); never in code.
const ENTRYWAY = "https://bsky.social";
export const MAX_GRAPHEMES = 300;

export function graphemes(s: string): number {
  return [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s)].length;
}

async function xrpc(base: string, method: string, opts: { jwt?: string; body?: unknown; raw?: Uint8Array; type?: string; query?: Record<string, string> } = {}) {
  const url = new URL(`${base}/xrpc/${method}`);
  for (const [k, v] of Object.entries(opts.query ?? {})) url.searchParams.set(k, v);
  const headers: Record<string, string> = {};
  if (opts.jwt) headers.Authorization = `Bearer ${opts.jwt}`;
  let body: BodyInit | undefined;
  if (opts.raw) { body = opts.raw; headers["Content-Type"] = opts.type ?? "application/octet-stream"; }
  else if (opts.body !== undefined) { body = JSON.stringify(opts.body); headers["Content-Type"] = "application/json"; }
  const res = await fetch(url, { method: body ? "POST" : "GET", headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Bluesky: ${data.message ?? data.error ?? res.statusText}`);
  return data;
}

export type Session = { did: string; handle: string; jwt: string; pds: string };

export async function signIn(identifier: string, password: string, host?: string): Promise<Session> {
  const s = await xrpc(host ? `https://${host}` : ENTRYWAY, "com.atproto.server.createSession", { body: { identifier, password } });
  const svc = (s.didDoc?.service ?? []).find((x: { id: string }) => x.id === "#atproto_pds");
  return { did: s.did, handle: s.handle, jwt: s.accessJwt, pds: svc?.serviceEndpoint ?? ENTRYWAY };
}

type Facet = { index: { byteStart: number; byteEnd: number }; features: Record<string, string>[] };

// Links and #hashtags need "facets" (byte ranges) to be clickable on Bluesky.
function facets(text: string): Facet[] {
  const enc = new TextEncoder();
  const byteAt = (i: number) => enc.encode(text.slice(0, i)).length;
  const out: Facet[] = [];
  for (const m of text.matchAll(/https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/g)) {
    out.push({ index: { byteStart: byteAt(m.index!), byteEnd: byteAt(m.index! + m[0].length) }, features: [{ $type: "app.bsky.richtext.facet#link", uri: m[0] }] });
  }
  for (const m of text.matchAll(/(^|\s)(#[\p{L}\p{N}_]*\p{L}[\p{L}\p{N}_]*)/gu)) {
    const start = m.index! + m[1].length;
    out.push({ index: { byteStart: byteAt(start), byteEnd: byteAt(start + m[2].length) }, features: [{ $type: "app.bsky.richtext.facet#tag", tag: m[2].slice(1) }] });
  }
  return out;
}

const meta = (html: string, prop: string) =>
  html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, "i"))?.[1]
  ?? html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, "i"))?.[1];
const unent = (s = "") => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// A link card for the first URL in the post (Bluesky doesn't build one itself). Best effort: no card on any failure.
async function linkCard(s: Session, text: string) {
  const url = text.match(/https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/)?.[0];
  if (!url) return undefined;
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; GrowthwayPoster/1.0)" }, signal: AbortSignal.timeout(6000) });
    const html = (await res.text()).slice(0, 400_000);
    const title = unent(meta(html, "og:title") ?? html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? url).trim().slice(0, 300);
    const description = unent(meta(html, "og:description") ?? meta(html, "description") ?? "").trim().slice(0, 1000);
    const external: Record<string, unknown> = { uri: url, title, description };
    const img = meta(html, "og:image");
    if (img) {
      const ir = await fetch(new URL(unent(img), url), { signal: AbortSignal.timeout(6000) });
      const bytes = new Uint8Array(await ir.arrayBuffer());
      const type = ir.headers.get("content-type") ?? "image/jpeg";
      if (ir.ok && bytes.length < 950_000 && type.startsWith("image/")) {
        const up = await xrpc(s.pds, "com.atproto.repo.uploadBlob", { jwt: s.jwt, raw: bytes, type });
        external.thumb = up.blob;
      }
    }
    return { $type: "app.bsky.embed.external", external };
  } catch {
    return undefined;
  }
}

export async function postText(s: Session, text: string): Promise<{ uri: string; cid: string; url: string }> {
  if (graphemes(text) > MAX_GRAPHEMES) throw new Error(`Bluesky posts are ${MAX_GRAPHEMES} characters at most (this is ${graphemes(text)})`);
  const record: Record<string, unknown> = { $type: "app.bsky.feed.post", text, createdAt: new Date().toISOString(), langs: ["en"] };
  const f = facets(text); if (f.length) record.facets = f;
  const embed = await linkCard(s, text); if (embed) record.embed = embed;
  const r = await xrpc(s.pds, "com.atproto.repo.createRecord", { jwt: s.jwt, body: { repo: s.did, collection: "app.bsky.feed.post", record } });
  return { uri: r.uri, cid: r.cid, url: `https://bsky.app/profile/${s.handle}/post/${String(r.uri).split("/").pop()}` };
}

// Public counts, no sign-in needed. Up to 25 post URIs per call.
export async function counts(uris: string[]) {
  const out = new Map<string, { likes: number; reposts: number; replies: number; quotes: number }>();
  for (let i = 0; i < uris.length; i += 25) {
    const url = new URL("https://public.api.bsky.app/xrpc/app.bsky.feed.getPosts");
    for (const u of uris.slice(i, i + 25)) url.searchParams.append("uris", u);
    const r = await fetch(url).then((x) => x.json()).catch(() => ({}));
    for (const p of r.posts ?? []) out.set(p.uri, { likes: p.likeCount ?? 0, reposts: p.repostCount ?? 0, replies: p.replyCount ?? 0, quotes: p.quoteCount ?? 0 });
  }
  return out;
}
