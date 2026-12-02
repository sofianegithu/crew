import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { STARTER_AGENTS, BOSS_AGENT, DEFAULT_MODEL } from "@/lib/agents/starter-library";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers create projects" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim().slice(0, 140);
  const eventType = String(body.eventType ?? "general").slice(0, 60);
  const brief = String(body.brief ?? "").slice(0, 20000);
  const creditCap = body.creditCap === null || body.creditCap === undefined || body.creditCap === ""
    ? null
    : Math.max(0, Number(body.creditCap));
  const crew: string[] = Array.isArray(body.crew) ? body.crew.map(String) : STARTER_AGENTS.map((a) => a.key);
  if (!name) return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  if (creditCap !== null && !Number.isFinite(creditCap)) {
    return NextResponse.json({ error: "Credit cap must be a number" }, { status: 400 });
  }

  // 1. project (RLS: managers may insert)
  const { data: project, error: pErr } = await supabase
    .from("projects")
    .insert({ agency_id: member.agency_id, name, event_type: eventType, credit_cap: creditCap, created_by: member.id })
    .select("id")
    .single();
  if (pErr || !project) return NextResponse.json({ error: pErr?.message ?? "project failed" }, { status: 500 });

  // 2. creator joins the project
  const { error: pmErr } = await supabase.from("project_members").insert({
    project_id: project.id,
    member_id: member.id,
    department: null,
    added_by: member.id,
  });
  if (pmErr) return NextResponse.json({ error: pmErr.message }, { status: 500 });

  // 3. brief into shared memory
  if (brief.trim()) {
    const { error: mErr } = await supabase.from("memory_items").insert({
      agency_id: member.agency_id,
      project_id: project.id,
      type: "brief",
      title: "Client brief",
      content: { text: brief },
      updated_by_member: member.id,
    });
    if (mErr) return NextResponse.json({ error: mErr.message }, { status: 500 });
  }

  // 4. crew: selected starter agents + the boss agent (always on)
  const picked = STARTER_AGENTS.filter((a) => crew.includes(a.key));
  const rows = [...picked, BOSS_AGENT].map((a) => ({
    agency_id: member.agency_id,
    project_id: project.id,
    name: a.name,
    department: a.key,
    instructions: a.instructions,
    model_id: DEFAULT_MODEL,
    is_starter: true,
    created_by: member.id,
  }));
  const { error: agErr } = await supabase.from("agents").insert(rows);
  if (agErr) return NextResponse.json({ error: agErr.message }, { status: 500 });

  // 5. welcome event (service role: system events are not user-authored)
  const admin = getAdminSupabase();
  await admin.from("events").insert({
    agency_id: member.agency_id,
    project_id: project.id,
    kind: "system",
    body: `Project created. Crew: ${picked.map((a) => a.name).join(", ") || "no department agents"} + Boss. ${
      brief.trim() ? "Brief saved to shared memory." : "No brief yet - paste one in Memory."
    }`,
  });

  return NextResponse.json({ ok: true, projectId: project.id });
}
