import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-requested-with",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  const json = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let stage = "omgeving controleren";
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anon || !service) return json({ error: "Supabase mist een vereiste omgevingsvariabele." }, 500);

    stage = "sessie controleren";
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!jwt) return json({ error: "Je moet aangemeld zijn." }, 401);
    const caller = createClient(url, anon, { global: { headers: { Authorization: `Bearer ${jwt}` } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: userData, error: authError } = await caller.auth.getUser(jwt);
    if (authError || !userData.user) return json({ error: "Je sessie is ongeldig. Meld opnieuw aan." }, 401);

    stage = "administrator controleren";
    const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: profile, error: profileError } = await admin.from("coaches").select("role").eq("id", userData.user.id).maybeSingle();
    if (profileError) throw profileError;
    if (profile?.role !== "admin") return json({ error: "Alleen een administrator mag records verwijderen." }, 403);

    stage = "verwijderactie lezen";
    const body = await req.json();
    const action = String(body.action ?? "");
    if (action === "delete_player") {
      const playerId = String(body.player_id ?? "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(playerId)) return json({ error: "Ongeldig speelster-ID." }, 400);
      stage = "speelster controleren";
      const { data: player, error: playerCheck } = await admin.from("players").select("id").eq("id", playerId).maybeSingle();
      if (playerCheck) throw playerCheck;
      if (!player) return json({ error: "Deze speelster bestaat niet (meer)." }, 404);
      stage = "evaluaties verwijderen";
      const { error: evalError } = await admin.from("evaluations").delete().eq("player_id", playerId);
      if (evalError) throw evalError;
      stage = "trainerkoppelingen verwijderen";
      const { error: linksError } = await admin.from("coach_players").delete().eq("player_id", playerId);
      if (linksError) throw linksError;
      stage = "speelster verwijderen";
      const { error: deleteError } = await admin.from("players").delete().eq("id", playerId);
      if (deleteError) throw deleteError;
      return json({ success: true, action });
    }

    if (action === "delete_coach") {
      const coachId = String(body.coach_id ?? "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(coachId)) return json({ error: "Ongeldig coach-ID." }, 400);
      if (coachId === userData.user.id) return json({ error: "Je kunt je eigen administratoraccount niet verwijderen." }, 400);
      const { data: target, error: targetError } = await admin.from("coaches").select("id,role").eq("id", coachId).maybeSingle();
      if (targetError) throw targetError;
      if (!target) return json({ error: "Deze coach bestaat niet (meer)." }, 404);
      if (target.role === "admin") return json({ error: "Administratoraccounts zijn beschermd." }, 403);

      // Behoud de evaluaties, maar verwijder de naam en de verwijzing naar deze coach.
      const { error: evalUpdateError } = await admin.from("evaluations").update({ coach_name: "", coach_user_id: null }).eq("coach_user_id", coachId);
      if (evalUpdateError) throw new Error("Evaluaties konden niet veilig worden geanonimiseerd; coach is niet verwijderd. " + evalUpdateError.message);

      // Bijdragersregistratie bevat een verplichte user-ID; verwijder enkel die auditregels.
      const { error: contributorsError } = await admin.from("evaluation_contributors").delete().eq("coach_user_id", coachId);
      if (contributorsError) throw new Error("Bijdragersregistratie kon niet worden opgeschoond; coach is niet verwijderd. " + contributorsError.message);
      const { error: linksError } = await admin.from("coach_players").delete().eq("coach_user_id", coachId);
      if (linksError) throw linksError;

      const { error: userDeleteError } = await admin.auth.admin.deleteUser(coachId);
      if (userDeleteError) throw new Error("Evaluaties zijn geanonimiseerd en koppelingen verwijderd, maar het account kon niet worden verwijderd. " + userDeleteError.message);
      const { error: coachDeleteError } = await admin.from("coaches").delete().eq("id", coachId);
      if (coachDeleteError) throw coachDeleteError;
      return json({ success: true, action });
    }
    return json({ error: "Onbekende verwijderactie." }, 400);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("admin-delete fout bij stap:", stage, detail);
    return json({ error: `Fout bij stap: ${stage}. ${detail}` }, 500);
  }
});
