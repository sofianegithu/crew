import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers assign projects" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const memberId = String(body.memberId ?? "");
  const projectId = String(body.projectId ?? "");
  const department = ["creative", "budget", "runofshow", "clientcomms"].includes(body.department)
    ? body.department
    : null;
  if (!memberId || !projectId) return NextResponse.json({ error: "memberId and projectId required" }, { status: 400 });
  const { error } = await supabase.from("project_members").insert({
    project_id: projectId,
    member_id: memberId,
    department,
    added_by: member.id,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
