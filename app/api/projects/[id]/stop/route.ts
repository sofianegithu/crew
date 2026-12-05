import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/** Stop button: cancel queued agent work for this project and tell running work to discard its reply. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  // RLS: the project is only visible inside the member's own agency.
  const { data: project } = await supabase.from("projects").select("id").eq("id", projectId).maybeSingle();
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (member.role !== "manager") {
    const { data: pm } = await supabase.from("project_members").select("member_id").eq("project_id", projectId).eq("member_id", member.id).maybeSingle();
    if (!pm) return NextResponse.json({ error: "You are not in this project" }, { status: 403 });
  }
  const admin = getAdminSupabase();
  const since = new Date(Date.now() - 600_000).toISOString();
  const [{ data: jobs }, { data: runs }] = await Promise.all([
    admin.from("jobs").update({ status: "failed", finished_at: new Date().toISOString() }).eq("kind", "agent_run").eq("status", "queued").eq("payload->>projectId", projectId).select("id"),
    admin.from("runs").update({ error: "stopped" }).eq("project_id", projectId).eq("status", "running").gte("started_at", since).select("id"),
  ]);
  await admin.from("events").insert({
    agency_id: member.agency_id, project_id: projectId, kind: "system",
    body: `${member.display_name || "A teammate"} stopped the crew. Nothing more will be posted for the work in progress.`,
  });
  return NextResponse.json({ stopped: (jobs ?? []).length + (runs ?? []).length });
}
