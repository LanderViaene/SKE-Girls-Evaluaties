import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-requested-with",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const json = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return json({ error: "De Supabase-functie mist een vereiste omgevingsvariabele." }, 500);
    }

    const authorization = req.headers.get("Authorization") ?? "";
    const jwt = authorization.replace(/^Bearer\s+/i, "");
    if (!jwt) return json({ error: "Je moet aangemeld zijn." }, 401);

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${jwt}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await callerClient.auth.getUser(jwt);
    if (userError || !userData.user) return json({ error: "Je sessie is ongeldig. Meld opnieuw aan." }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: callerCoach, error: roleError } = await adminClient
      .from("coaches")
      .select("role")
      .eq("id", userData.user.id)
      .maybeSingle();
    if (roleError) throw roleError;
    if (callerCoach?.role !== "admin") return json({ error: "Alleen een administrator kan coaches uitnodigen." }, 403);

    const body = await req.json();
    const displayName = String(body.display_name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const redirectTo = String(body.redirect_to ?? "").trim();
    if (!displayName || displayName.length > 100) return json({ error: "Vul een geldige coachnaam in (maximaal 100 tekens)." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: "Vul een geldig e-mailadres in." }, 400);

    const { data: invitation, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
      data: { display_name: displayName },
      ...(redirectTo ? { redirectTo } : {}),
    });
    if (inviteError) return json({ error: inviteError.message }, 400);
    if (!invitation.user) return json({ error: "Supabase heeft geen gebruikersaccount teruggegeven." }, 500);

    const { error: profileError } = await adminClient.from("coaches").insert({
      id: invitation.user.id,
      display_name: displayName,
      role: "coach",
    });
    if (profileError) {
      return json({
        error: "De uitnodiging is verstuurd, maar het coachprofiel kon niet worden aangemaakt: " + profileError.message,
        invited: true,
      }, 500);
    }

    return json({ success: true, email, display_name: displayName });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Onbekende fout." }, 500);
  }
});
