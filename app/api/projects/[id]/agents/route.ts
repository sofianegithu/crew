import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers build agents" }, { status: 403 });

  // Custom agents are a paid-plan feature (pricing page: Studio and up).
  const { data: agencyRow } = await getAdminSupabase().from("agencies").select("plan").eq("id", member.agency_id).single();
  const plan = (agencyRow?.plan as string | undefined) ?? "pilot";
  if (plan === "pilot") {
    return NextResponse.json({ error: "Custom agents are part of the Studio plan. Upgrade in Settings to build your own.", code: "plan_limit" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim().slice(0, 80);
  const department = String(body.department ?? "custom").slice(0, 30);
  const instructions = String(body.instructions ?? "").trim().slice(0, 4000);
  if (!name || !instructions) return NextResponse.json({ error: "Name and instructions are required" }, { status: 400 });

  // The model is picked automatically: the dependable economy tier, same as the starter crew.
  const { data: model } = await supabase.from("model_registry").select("id").eq("active", true).eq("tier", "economy").limit(1).maybeSingle();
  if (!model) return NextResponse.json({ error: "No model available right now. Try again shortly." }, { status: 500 });
  const modelId = model.id as string;

  const { data: project } = await supabase.from("projects").select("agency_id").eq("id", projectId).single();
  const { data: agent, error } = await supabase
    .from("agents")
    .insert({
      agency_id: project!.agency_id,
      project_id: projectId,
      name,
      department: ["creative", "budget", "runofshow", "clientcomms", "boss", "custom"].includes(department) ? department : "custom",
      instructions,
      model_id: modelId,
      is_starter: false,
      created_by: member.id,
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, agentId: agent.id });
}
