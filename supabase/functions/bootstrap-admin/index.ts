import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SITE_ORIGIN = "https://lukiirwansyah76-bot.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-bootstrap-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });
  }
  if (req.headers.get("origin") !== SITE_ORIGIN) {
    return new Response(JSON.stringify({ error: "Origin not allowed" }), { status: 403, headers: corsHeaders });
  }

  const bootstrapSecret = Deno.env.get("LUKI_AIRDROP_BOOTSTRAP_SECRET");
  const expectedOwner = Deno.env.get("LUKI_AIRDROP_OWNER_EMAIL")?.trim().toLowerCase();
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!bootstrapSecret || !expectedOwner || !serviceRoleKey || !supabaseUrl || !anonKey) {
    return new Response(JSON.stringify({ error: "Server bootstrap configuration is incomplete" }), { status: 500, headers: corsHeaders });
  }
  if (req.headers.get("x-bootstrap-secret") !== bootstrapSecret) {
    return new Response(JSON.stringify({ error: "Invalid one-time bootstrap secret" }), { status: 403, headers: corsHeaders });
  }

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token || token === authorization) {
    return new Response(JSON.stringify({ error: "A valid signed-in user token is required" }), { status: 401, headers: corsHeaders });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) {
    return new Response(JSON.stringify({ error: "Could not verify the signed-in user" }), { status: 401, headers: corsHeaders });
  }
  if ((userData.user.email || "").trim().toLowerCase() !== expectedOwner) {
    return new Response(JSON.stringify({ error: "This account is not the configured project owner" }), { status: 403, headers: corsHeaders });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await adminClient.auth.admin.updateUserById(userData.user.id, {
    app_metadata: { ...(userData.user.app_metadata || {}), role: "admin" },
  });
  if (error) {
    return new Response(JSON.stringify({ error: "Admin role update failed" }), { status: 500, headers: corsHeaders });
  }

  return new Response(JSON.stringify({
    success: true,
    message: "Owner account promoted. Sign out and sign in again to refresh the admin claim.",
    user_id: data.user.id,
  }), { status: 200, headers: corsHeaders });
});
