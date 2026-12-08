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

export const URL_RE = /https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/g;

// Links show shortened in the post, the way the Bluesky app writes them ("cbc.ca/news/canada/britis..."), while the
// facet keeps the full address. So a long news URL costs about 30 characters of the 300, not 120.
export function shortUrl(u: string): string {
  const s = u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  return s.length > 30 ? `${s.slice(0, 27)}...` : s;
}
export function displayText(text: string): { text: string; links: { start: number; end: number; uri: string }[] } {
  let out = "", last = 0;
  const links: { start: number; end: number; uri: string }[] = [];
  for (const m of text.matchAll(URL_RE)) {
    out += text.slice(last, m.index!);
    const short = shortUrl(m[0]);
    links.push({ start: out.length, end: out.length + short.length, uri: m[0] });
    out += short;
    last = m.index! + m[0].length;
  }
  return { text: out + text.slice(last), links };
}
// A link alone on the last line is the post's "card link": it comes out of the text and is attached as the preview card,
// so it costs no characters (what you get in the Bluesky app by pasting a link and deleting it). On a post with images,
// which can't also carry a card, it goes in a reply under the post instead ("Source:" + the card).
export function splitCardLink(text: string): { text: string; card?: string } {
  const m = text.match(/\n[ \t]*(https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?])[ \t]*$/);
  if (!m || !text.slice(0, m.index).trim()) return { text };
  return { text: text.slice(0, m.index).trimEnd(), card: m[1] };
}
// What counts toward Bluesky's 300: the post as it will show, card link removed and other links shortened.
export const postLength = (text: string) => graphemes(displayText(splitCardLink(text).text).text);

// Links and #hashtags need "facets" (byte ranges) to be clickable on Bluesky.
function facets(text: string, links: { start: number; end: number; uri: string }[]): Facet[] {
  const enc = new TextEncoder();
  const byteAt = (i: number) => enc.encode(text.slice(0, i)).length;
  const out: Facet[] = links.map((l) => ({ index: { byteStart: byteAt(l.start), byteEnd: byteAt(l.end) }, features: [{ $type: "app.bsky.richtext.facet#link", uri: l.uri }] }));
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

// A link card for the first URL in the post (Bluesky doesn't build one itself). First Bluesky's own card service
// (what the Bluesky app uses), then the page itself. A bot-check page ("Just a moment...") gets no card. Best effort.
const BOT_PAGE = /^(just a moment|attention required|access denied|please wait|checking your browser|verifying|one moment|security check|403|404|error)/i;
async function linkCard(s: Session, text: string) {
  const url = text.match(/https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/)?.[0];
  if (!url) return undefined;
  try {
    let title = "", description = "", img = "";
    try {
      const c = await fetch(`https://cardyb.bsky.app/v1/extract?url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(6000) }).then((r) => r.json());
      if (!c.error) { title = c.title ?? ""; description = c.description ?? ""; img = c.image ?? ""; }
    } catch { /* fall through to the page itself */ }
    if (!title || BOT_PAGE.test(title.trim())) {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; GrowthwayPoster/1.0)" }, signal: AbortSignal.timeout(6000) });
      if (!res.ok) return undefined;
      const html = (await res.text()).slice(0, 400_000);
      title = unent(meta(html, "og:title") ?? html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? "").trim();
      description = unent(meta(html, "og:description") ?? meta(html, "description") ?? "").trim();
      img = meta(html, "og:image") ? unent(meta(html, "og:image")) : "";
    }
    if (!title || BOT_PAGE.test(title.trim())) return undefined;
    const external: Record<string, unknown> = { uri: url, title: title.slice(0, 300), description: description.slice(0, 1000) };
    if (img) {
      try {
        const ir = await fetch(new URL(img, url), { signal: AbortSignal.timeout(6000) });
        const bytes = new Uint8Array(await ir.arrayBuffer());
        const type = ir.headers.get("content-type") ?? "image/jpeg";
        if (ir.ok && bytes.length < 950_000 && type.startsWith("image/")) {
          const up = await xrpc(s.pds, "com.atproto.repo.uploadBlob", { jwt: s.jwt, raw: bytes, type });
          external.thumb = up.blob;
        }
      } catch { /* card without a picture */ }
    }
    return { $type: "app.bsky.embed.external", external };
  } catch {
    return undefined;
  }
}

// For a reply: the parent's uri+cid, and the thread root (the parent's own root if it is itself a reply).
async function replyRefs(parentUri: string) {
  const url = new URL("https://public.api.bsky.app/xrpc/app.bsky.feed.getPosts");
  url.searchParams.append("uris", parentUri);
  const r = await fetch(url).then((x) => x.json());
  const p = r.posts?.[0];
  if (!p) throw new Error("Bluesky: the post you're replying to was deleted or can't be seen");
  const parent = { uri: p.uri, cid: p.cid };
  return { root: p.record?.reply?.root ?? parent, parent };
}

// Width and height from a JPEG or PNG header, for Bluesky's aspectRatio (so the image isn't cropped oddly).
function imageSize(b: Uint8Array): { width: number; height: number } | undefined {
  if (b[0] === 0x89 && b[1] === 0x50) return { width: (b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19], height: (b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23] };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length - 9) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: (b[i + 5] << 8) | b[i + 6], width: (b[i + 7] << 8) | b[i + 8] };
      i += 2 + len;
    }
  }
  return undefined;
}

export type Img = { url: string; alt?: string };

// Up to 4 images (each under Bluesky's ~1 MB limit) as an images embed.
async function imagesEmbed(s: Session, imgs: Img[]) {
  const images = [];
  for (const im of imgs.slice(0, 4)) {
    const r = await fetch(im.url, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`Couldn't load an image for the post (${r.status})`);
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (bytes.length > 976_000) throw new Error("An image is over Bluesky's 1 MB limit; re-add it in the app and it will be shrunk");
    const type = r.headers.get("content-type")?.startsWith("image/") ? r.headers.get("content-type")! : "image/jpeg";
    const up = await xrpc(s.pds, "com.atproto.repo.uploadBlob", { jwt: s.jwt, raw: bytes, type });
    const size = imageSize(bytes);
    images.push({ image: up.blob, alt: (im.alt ?? "").slice(0, 2000), ...(size ? { aspectRatio: size } : {}) });
  }
  return { $type: "app.bsky.embed.images", images };
}

export async function postText(s: Session, text: string, replyTo?: string | null, imgs: Img[] = []): Promise<{ uri: string; cid: string; url: string }> {
  const split = splitCardLink(text);
  const shown = displayText(split.text);
  const n = graphemes(shown.text);
  if (n > MAX_GRAPHEMES) throw new Error(`Bluesky posts are ${MAX_GRAPHEMES} characters at most (this is ${n})`);
  const record: Record<string, unknown> = { $type: "app.bsky.feed.post", text: shown.text, createdAt: new Date().toISOString(), langs: ["en"] };
  if (replyTo) record.reply = await replyRefs(replyTo);
  const f = facets(shown.text, shown.links); if (f.length) record.facets = f;
  // Images win over a link card (a post can show one or the other); in-text links stay clickable.
  const embed = imgs.length ? await imagesEmbed(s, imgs) : await linkCard(s, split.card ?? text); if (embed) record.embed = embed;
  const r = await xrpc(s.pds, "com.atproto.repo.createRecord", { jwt: s.jwt, body: { repo: s.did, collection: "app.bsky.feed.post", record } });
  if (imgs.length && split.card) {
    // The source as a reply under the image post, best effort: the main post is already up.
    try {
      const me = { uri: r.uri, cid: r.cid };
      const root = (record.reply as { root?: { uri: string; cid: string } } | undefined)?.root ?? me;
      const card = await linkCard(s, split.card);
      const src = card ? { text: "Source:", links: [] } : displayText(`Source: ${split.card}`);
      const reply: Record<string, unknown> = { $type: "app.bsky.feed.post", text: src.text, createdAt: new Date().toISOString(), langs: ["en"], reply: { root, parent: me } };
      if (card) reply.embed = card; else reply.facets = facets(src.text, src.links);
      await xrpc(s.pds, "com.atproto.repo.createRecord", { jwt: s.jwt, body: { repo: s.did, collection: "app.bsky.feed.post", record: reply } });
    } catch { /* the post is up; the source reply is a bonus */ }
  }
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

export type Found = { uri: string; url: string; author: string; name: string; followers?: number; text: string; at: string; likes: number; reposts: number; replies: number; via: string };

function simplify(p: Record<string, any>, via: string): Found {
  const rkey = String(p.uri).split("/").pop();
  return { uri: p.uri, url: `https://bsky.app/profile/${p.author.handle}/post/${rkey}`, author: p.author.handle, name: p.author.displayName ?? "",
    text: p.record?.text ?? "", at: p.record?.createdAt ?? p.indexedAt, likes: p.likeCount ?? 0, reposts: p.repostCount ?? 0, replies: p.replyCount ?? 0, via };
}

// Recent posts worth replying to: the account's own Following timeline, plus searches, from the last `hours`.
// Reads only; nothing is posted. Skips the account's own posts and replies-to-replies.
export async function discover(s: Session, queries: string[], hours = 8): Promise<Found[]> {
  const since = new Date(Date.now() - hours * 3600e3).toISOString();
  const out = new Map<string, Found>();
  const keep = (p: Record<string, any>, via: string) => {
    if (!p?.uri || p.author?.did === s.did) return;
    const at = p.record?.createdAt ?? p.indexedAt;
    if (!at || at < since) return;
    if (!out.has(p.uri)) out.set(p.uri, simplify(p, via));
  };
  try {
    let cursor: string | undefined;
    for (let i = 0; i < 3; i++) {
      const t = await xrpc(s.pds, "app.bsky.feed.getTimeline", { jwt: s.jwt, query: { limit: "100", ...(cursor ? { cursor } : {}) } });
      for (const it of t.feed ?? []) if (!it.reason) keep(it.post, "following");
      cursor = t.cursor;
      const last = t.feed?.at(-1)?.post?.indexedAt;
      if (!cursor || (last && last < since)) break;
    }
  } catch (_) { /* timeline is best effort */ }
  for (const q of queries.slice(0, 12)) {
    try {
      const r = await xrpc(s.pds, "app.bsky.feed.searchPosts", { jwt: s.jwt, query: { q, sort: "top", since, limit: "25", lang: "en" } });
      for (const p of r.posts ?? []) keep(p, `search: ${q}`);
    } catch (_) { /* one failed search shouldn't stop the rest */ }
  }
  return [...out.values()].sort((a, b) => (b.likes + 2 * b.reposts + b.replies) - (a.likes + 2 * a.reposts + a.replies)).slice(0, 60);
}
