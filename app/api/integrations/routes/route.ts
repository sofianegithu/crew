import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/** Add a routing rule: traffic matching `match` on this integration lands in `projectId`. */
export async function POST(req: Request) {
  const { user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers manage routes" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const integrationId = String(body.integrationId ?? "");
  const projectId = String(body.projectId ?? "");
  const match = String(body.match ?? "").trim().toLowerCase().slice(0, 200);
  if (!integrationId || !projectId || !match) return NextResponse.json({ error: "integrationId, projectId and match are required" }, { status: 400 });

  const admin = getAdminSupabase();
  const { data: integration } = await admin.from("integrations").select("id").eq("id", integrationId).eq("agency_id", member.agency_id).maybeSingle();
  const { data: project } = await admin.from("projects").select("id").eq("id", projectId).eq("agency_id", member.agency_id).maybeSingle();
  if (!integration || !project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { error } = await admin.from("integration_routes").upsert({ integration_id: integrationId, project_id: projectId, match });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers manage routes" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const id = String(body.id ?? "");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const admin = getAdminSupabase();
  const { data: route } = await admin
    .from("integration_routes")
    .select("id, integrations!inner(agency_id)")
    .eq("id", id)
    .maybeSingle();
  const owner = (route?.integrations as unknown as { agency_id: string } | undefined)?.agency_id;
  if (!route || owner !== member.agency_id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await admin.from("integration_routes").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
