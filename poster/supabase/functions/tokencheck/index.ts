// Diagnoses saved Instagram tokens with Meta's debug_token (never returns a token): validity, expiry, scopes,
// granular page access and Meta's own error, plus the app's status. Callers: pg_cron key or a dashboard admin.
import { Account, admin, authorized, cors, json, tokenFor } from "./common.ts";

const G = "https://graph.facebook.com";
async function get(path: string, params: Record<string, string>) {
  const u = new URL(`${G}/${path}`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const r = await fetch(u); return await r.json().catch(() => ({}));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = admin();
  if (!(await authorized(req, db))) return json({ error: "unauthorized" }, 401);
  const secret = Deno.env.get("FB_APP_SECRET") || (await db.rpc("fb_app_secret")).data;
  const { data: accounts } = await db.from("ig_accounts").select("id,handle,token_secret,api_host,ig_user_id").eq("platform", "instagram");
  const out: unknown[] = [];
  let appId = "";
  for (const a of (accounts ?? []) as Account[]) {
    const t = tokenFor(a); if (!t) { out.push({ handle: a.handle, token: "none" }); continue; }
    const app = await get("app", { access_token: t, fields: "id" });
    appId = appId || app.id || "1740027607856424";
    const d = (await get("debug_token", { input_token: t, access_token: `${appId}|${secret}` })).data ?? {};
    out.push({ handle: a.handle, app_lookup_error: app.error?.message, is_valid: d.is_valid, type: d.type, expires_at: d.expires_at,
      data_access_expires_at: d.data_access_expires_at, scopes: d.scopes, granular: d.granular_scopes, error: d.error, user_id: d.user_id, profile_id: d.profile_id });
  }
  const appInfo = await get(appId || "1740027607856424", { access_token: `${appId || "1740027607856424"}|${secret}`, fields: "name,link,restrictions" });
  return json({ accounts: out, app: appInfo });
});
