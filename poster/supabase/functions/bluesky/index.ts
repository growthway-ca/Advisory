// Connects a Bluesky account from the dashboard: {connect: {handle, password, label}}.
// Checks the app password by signing in, then saves it to Vault and the account (DID, PDS host) to ig_accounts.
// Posting itself happens in the publisher, like Instagram, and only for posts Matt approved.
import { admin, authorized, cors, json } from "../_shared/common.ts";
import { discover, signIn } from "../_shared/bsky.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = admin();
  if (!(await authorized(req, db))) return json({ error: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
  // {discover: {handle, queries, hours}}: recent posts to reply to, read with that account's own sign-in.
  if (body.discover) {
    const d = body.discover;
    const { data: a } = await db.from("ig_accounts").select("id,handle,api_host,ig_user_id").eq("platform", "bluesky").eq("handle", String(d.handle ?? "")).maybeSingle();
    if (!a) return json({ error: "that Bluesky account isn't connected" }, 404);
    const { data: toks } = await db.rpc("ig_tokens");
    const pw = (toks ?? []).find((t: { account_id: string }) => t.account_id === a.id)?.token;
    if (!pw) return json({ error: "no app password saved" }, 400);
    try {
      const s = await signIn(a.ig_user_id ?? a.handle, pw, a.api_host);
      const found = await discover(s, Array.isArray(d.queries) ? d.queries.map(String) : [], Number(d.hours) || 8);
      return json({ ok: true, count: found.length, posts: found });
    } catch (e) { return json({ error: (e as Error).message }, 502); }
  }
  // {media: {post_id, op: "urls", files: ["01.jpg", ...]}} -> signed upload URLs for a Bluesky post's images
  // {media: {post_id, op: "set", items: [{path, alt}]}}      -> save which images (max 4) and their alt text
  if (body.media) {
    const m = body.media;
    const { data: post } = await db.from("posts").select("id,kind,status").eq("id", String(m.post_id ?? "")).maybeSingle();
    if (!post || post.kind !== "text") return json({ error: "post not found" }, 404);
    if (!["pending", "failed", "approved"].includes(post.status)) return json({ error: "this post can't be changed now" }, 400);
    if (m.op === "urls") {
      const files: string[] = Array.isArray(m.files) ? m.files.map(String) : [];
      if (!files.length || files.length > 4 || !files.every((n) => /^[a-z0-9-]{1,40}\.jpg$/.test(n))) return json({ error: "bad file names" }, 400);
      const urls: Record<string, unknown> = {};
      for (const n of files) {
        const r = await db.storage.from("reels").createSignedUploadUrl(`${post.id}/${n}`, { upsert: true });
        if (r.error) return json({ error: r.error.message }, 500);
        urls[n] = { ...r.data, path: `${post.id}/${n}` };
      }
      return json({ urls });
    }
    if (m.op === "set") {
      const items = (Array.isArray(m.items) ? m.items : []).slice(0, 4);
      if (!items.every((x: { path?: string }) => typeof x.path === "string" && x.path.startsWith(`${post.id}/`))) return json({ error: "bad image path" }, 400);
      const { error } = await db.from("posts").update({ media: items.length ? items.map((x: { path: string }) => x.path) : null, media_alt: items.length ? items.map((x: { alt?: string }) => String(x.alt ?? "").slice(0, 2000)) : null }).eq("id", post.id);
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }
    return json({ error: "op must be urls or set" }, 400);
  }
  const c = body.connect;
  if (!c?.handle || !c?.password) return json({ error: "handle and app password are required" }, 400);
  const handle = String(c.handle).trim().replace(/^@/, "").toLowerCase();
  const password = String(c.password).trim();
  if (!/^[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/.test(password))
    return json({ error: "That doesn't look like an app password (xxxx-xxxx-xxxx-xxxx). Make one in Bluesky: Settings → Privacy and security → App passwords. Never use your main password." }, 400);
  let s;
  try { s = await signIn(handle, password); } catch (e) { return json({ error: (e as Error).message }, 400); }
  const row = {
    handle: s.handle, label: String(c.label ?? "").trim() || s.handle, platform: "bluesky",
    token_secret: `BSKY_${s.handle.replace(/[^a-z0-9]/gi, "_").toUpperCase()}`, api_host: new URL(s.pds).host,
    ig_user_id: s.did, active: true, last_error: null,
  };
  const { data: acc, error } = await db.from("ig_accounts").upsert(row, { onConflict: "platform,handle" }).select("id").single();
  if (error) return json({ error: error.message }, 500);
  const { error: e2 } = await db.rpc("set_ig_token", { p_account: acc.id, p_token: password });
  if (e2) return json({ error: e2.message }, 500);
  return json({ ok: true, handle: s.handle, message: `Connected @${s.handle} on Bluesky.` });
});
