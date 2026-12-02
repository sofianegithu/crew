import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/** Version history of one memory item (diffs against current). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const itemId = new URL(req.url).searchParams.get("itemId") ?? "";
  const { data: item } = await supabase.from("memory_items").select("id").eq("id", itemId).eq("project_id", projectId).single();
  if (!item) return NextResponse.json({ versions: [] });
  const { data } = await supabase
    .from("memory_item_versions")
    .select("id, version, title, content, change_summary, changed_at")
    .eq("item_id", itemId)
    .order("version", { ascending: false })
    .limit(10);
  return NextResponse.json({ versions: data ?? [] });
}

/** Edit a memory item (manager). The DB trigger archives the old version. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers edit memory directly" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const itemId = String(body.itemId ?? "");
  const title = String(body.title ?? "").trim().slice(0, 160);
  let content: unknown;
  try {
    content = JSON.parse(String(body.contentJson ?? ""));
  } catch {
    return NextResponse.json({ error: "Content must be valid JSON" }, { status: 400 });
  }
  if (!itemId || !title) return NextResponse.json({ error: "Missing itemId or title" }, { status: 400 });

  const { data: existing } = await supabase
    .from("memory_items")
    .select("id, project_id, version, title")
    .eq("id", itemId)
    .eq("project_id", projectId)
    .single();
  if (!existing) return NextResponse.json({ error: "Memory item not found" }, { status: 404 });

  const admin = getAdminSupabase();
  const { error } = await admin
    .from("memory_items")
    .update({
      title,
      content,
      version: (existing.version ?? 1) + 1,
      updated_by_member: member.id,
      updated_by_agent: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", itemId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await admin.from("events").insert({
    agency_id: member.agency_id,
    project_id: projectId,
    kind: "memory_change",
    body: `${member.display_name || "A manager"} edited memory item "${title}" (v${(existing.version ?? 1) + 1}).`,
  });
  return NextResponse.json({ ok: true, version: (existing.version ?? 1) + 1 });
}
