// Connects a Bluesky account from the dashboard: {connect: {handle, password, label}}.
// Checks the app password by signing in, then saves it to Vault and the account (DID, PDS host) to ig_accounts.
// Posting itself happens in the publisher, like Instagram, and only for posts Matt approved.
import { admin, authorized, cors, json } from "../_shared/common.ts";
import { signIn } from "../_shared/bsky.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = admin();
  if (!(await authorized(req, db))) return json({ error: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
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
