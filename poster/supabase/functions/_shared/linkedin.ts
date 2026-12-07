// LinkedIn Posts API for a member account (w_member_social). Text posts and document posts (a PDF built from
// the carousel's slide JPEGs, which LinkedIn shows as a swipeable carousel).
import { PDFDocument } from "npm:pdf-lib@1.17.1";

// LinkedIn's versioned API wants a YYYYMM version that is live (roughly the last 12 months). Set LINKEDIN_VERSION to
// pin one; otherwise try recent months, newest first, and remember the first one LinkedIn accepts.
let version = Deno.env.get("LINKEDIN_VERSION") ?? "";
function candidates(): string[] {
  if (version) return [version];
  const out: string[] = [], d = new Date();
  for (let k = 1; k <= 8; k++) { const x = new Date(d.getFullYear(), d.getMonth() - k, 1); out.push(`${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, "0")}`); }
  return out;
}

async function rest(token: string, path: string, init: RequestInit = {}): Promise<Response> {
  let last: Response | undefined;
  for (const v of candidates()) {
    const r = await fetch(`https://api.linkedin.com/rest/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, "LinkedIn-Version": v, "X-Restli-Protocol-Version": "2.0.0", "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    if (r.status === 426 || (r.status === 400 && /version/i.test(await r.clone().text()))) { last = r; continue; }
    version = v;
    return r;
  }
  return last!;
}

async function fail(r: Response, what: string): Promise<never> {
  const t = await r.text();
  let m = t; try { m = JSON.parse(t).message ?? t; } catch { /* plain text */ }
  if (r.status === 401) m = `LinkedIn sign-in expired: reconnect in Accounts (${m})`;
  throw new Error(`${what}: ${m}`.slice(0, 500));
}

// Commentary uses LinkedIn's "little text" format: reserved characters need a backslash, hashtags become links.
export function commentary(text: string): string {
  const esc = (s: string) => s.replace(/[\\|{}@\[\]()<>#*_~]/g, (c) => `\\${c}`);
  return text.split(/(#[\p{L}\p{N}_]+)/u).map((part) => /^#[\p{L}\p{N}_]+$/u.test(part) ? `{hashtag|\\#|${part.slice(1)}}` : esc(part)).join("");
}

function body(author: string, text: string, content?: unknown) {
  return JSON.stringify({
    author, commentary: commentary(text), visibility: "PUBLIC",
    distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
    ...(content ? { content } : {}), lifecycleState: "PUBLISHED", isReshareDisabledByAuthor: false,
  });
}

async function create(token: string, payload: string) {
  const r = await rest(token, "posts", { method: "POST", body: payload });
  if (r.status !== 201) await fail(r, "LinkedIn post");
  const urn = r.headers.get("x-restli-id") ?? "";
  return { urn, url: `https://www.linkedin.com/feed/update/${urn}/` };
}

export async function liText(token: string, author: string, text: string) {
  return create(token, body(author, text));
}

// Slide JPEGs -> one PDF page each at the image's own size.
export async function slidesPdf(urls: string[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  for (const u of urls) {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`Couldn't load slide ${u}`);
    const img = await pdf.embedJpg(new Uint8Array(await r.arrayBuffer()));
    pdf.addPage([img.width, img.height]).drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  return await pdf.save();
}

export async function liDocument(token: string, author: string, text: string, title: string, slideUrls: string[]) {
  const pdf = await slidesPdf(slideUrls);
  const init = await rest(token, "documents?action=initializeUpload", { method: "POST", body: JSON.stringify({ initializeUploadRequest: { owner: author } }) });
  if (!init.ok) await fail(init, "LinkedIn document upload");
  const { value } = await init.json();
  const up = await fetch(value.uploadUrl, { method: "PUT", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/pdf" }, body: new Blob([pdf as BlobPart]) });
  if (!up.ok) await fail(up, "LinkedIn document upload");
  // LinkedIn processes the PDF before it can be attached; wait up to about 30 seconds.
  for (let k = 0; k < 15; k++) {
    const st = await rest(token, `documents/${encodeURIComponent(value.document)}`);
    const status = st.ok ? (await st.json()).status : "";
    if (status === "AVAILABLE") break;
    if (status === "PROCESSING_FAILED") throw new Error("LinkedIn couldn't process the PDF");
    await new Promise((r) => setTimeout(r, 2000));
  }
  return create(token, body(author, text, { media: { title: title.slice(0, 200), id: value.document } }));
}
