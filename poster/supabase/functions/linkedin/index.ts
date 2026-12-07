// Connects a LinkedIn member account with OAuth ("Sign In with LinkedIn using OpenID Connect" + "Share on LinkedIn").
//   POST {start: {return_to}} (signed-in admin) -> {url}: send the browser there.
//   GET ?code&state (LinkedIn's redirect)       -> exchanges the code, saves the token to Vault, redirects back.
// Needs the LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET Edge Function secrets, and this function's URL
// (…/functions/v1/linkedin) listed as an Authorized redirect URL in the LinkedIn app.
// Posting happens in the publisher, only for posts Matt approved.
import { admin, authorized, cors, json } from "../_shared/common.ts";

const REDIRECT = `${Deno.env.get("SUPABASE_URL")}/functions/v1/linkedin`;
const ALLOWED_RETURN = /^https:\/\/(growthway-poster\.netlify\.app|localhost(:\d+)?)(\/|$)/;

function back(to: string, msg: string, ok: boolean) {
  const u = new URL(to);
  u.searchParams.set("linkedin", ok ? "connected" : "error");
  u.searchParams.set("msg", msg.slice(0, 300));
  return new Response(null, { status: 302, headers: { Location: u.toString() } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = admin();
  const id = Deno.env.get("LINKEDIN_CLIENT_ID"), secret = Deno.env.get("LINKEDIN_CLIENT_SECRET");

  if (req.method === "GET") {
    const q = new URL(req.url).searchParams;
    const state = q.get("state") ?? "";
    const { data: st } = await db.from("oauth_states").delete().eq("state", state).select("return_to,created_at").maybeSingle();
    if (!st) return new Response("This sign-in link has expired. Start again from the dashboard.", { status: 400 });
    const to = st.return_to;
    if (Date.now() - new Date(st.created_at).getTime() > 15 * 60 * 1000) return back(to, "The sign-in took too long. Try again.", false);
    if (q.get("error")) return back(to, q.get("error_description") ?? q.get("error")!, false);
    if (!id || !secret) return back(to, "LinkedIn app keys aren't set in Supabase yet.", false);
    try {
      const tr = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "authorization_code", code: q.get("code") ?? "", redirect_uri: REDIRECT, client_id: id, client_secret: secret }),
      });
      const tok = await tr.json();
      if (!tr.ok || !tok.access_token) throw new Error(tok.error_description ?? "LinkedIn didn't return a token");
      const me = await (await fetch("https://api.linkedin.com/v2/userinfo", { headers: { Authorization: `Bearer ${tok.access_token}` } })).json();
      if (!me.sub) throw new Error("Couldn't read the LinkedIn profile (is the OpenID Connect product added to the app?)");
      const scopes = String(tok.scope ?? "");
      if (scopes && !scopes.includes("w_member_social")) throw new Error("Posting permission missing: add the \"Share on LinkedIn\" product to the app");
      const row = {
        handle: String(me.name ?? me.sub), label: String(me.name ?? "LinkedIn"), platform: "linkedin",
        token_secret: `LINKEDIN_${String(me.sub).replace(/[^a-z0-9]/gi, "_").toUpperCase()}`, api_host: "api.linkedin.com",
        ig_user_id: `urn:li:person:${me.sub}`, active: true, last_error: null,
        token_expires_at: new Date(Date.now() + Number(tok.expires_in ?? 5184000) * 1000).toISOString(),
      };
      const { data: acc, error } = await db.from("ig_accounts").upsert(row, { onConflict: "platform,handle" }).select("id").single();
      if (error) throw new Error(error.message);
      const { error: e2 } = await db.rpc("set_ig_token", { p_account: acc.id, p_token: tok.access_token });
      if (e2) throw new Error(e2.message);
      return back(to, `Connected ${row.label} on LinkedIn.`, true);
    } catch (e) { return back(to, (e as Error).message, false); }
  }

  if (!(await authorized(req, db))) return json({ error: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
  if (body.start) {
    if (!id || !secret) return json({ error: "Add the LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET secrets in Supabase first (see SETUP.md)." }, 400);
    const to = String(body.start.return_to ?? "");
    if (!ALLOWED_RETURN.test(to)) return json({ error: "bad return address" }, 400);
    await db.from("oauth_states").delete().lt("created_at", new Date(Date.now() - 864e5).toISOString());
    const state = crypto.randomUUID();
    const { error } = await db.from("oauth_states").insert({ state, return_to: to });
    if (error) return json({ error: error.message }, 500);
    const u = new URL("https://www.linkedin.com/oauth/v2/authorization");
    u.search = new URLSearchParams({ response_type: "code", client_id: id, redirect_uri: REDIRECT, state, scope: "openid profile w_member_social" }).toString();
    return json({ url: u.toString() });
  }
  return json({ error: "nothing to do" }, 400);
});
