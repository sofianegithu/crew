import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { makeShareToken } from "@/lib/share";

export const runtime = "nodejs";

/** Create a read-only share link for this project's room. Managers only. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Only managers can share a project" }, { status: 403 });
  const { data: project } = await supabase.from("projects").select("id").eq("id", id).eq("agency_id", member.agency_id).maybeSingle();
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const admin = getAdminSupabase();
  const { data: row } = await admin.from("app_config").select("value").eq("key", `share_epoch_${id}`).maybeSingle();
  const epoch = Number(row?.value ?? 0) || 0;
  const token = makeShareToken(id, epoch);
  if (!token) return NextResponse.json({ error: "Sharing is not configured on this deployment" }, { status: 500 });
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin;
  return NextResponse.json({ ok: true, url: `${base}/share/${token}`, expiresInDays: 30 });
}

/** Revoke every share link ever made for this project: bump the epoch so old tokens stop verifying. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Only managers can manage share links" }, { status: 403 });
  const { data: project } = await supabase.from("projects").select("id").eq("id", id).eq("agency_id", member.agency_id).maybeSingle();
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const admin = getAdminSupabase();
  const key = `share_epoch_${id}`;
  const { data: row } = await admin.from("app_config").select("value").eq("key", key).maybeSingle();
  const next = (Number(row?.value ?? 0) || 0) + 1;
  const { error } = await admin.from("app_config").upsert({ key, value: String(next) });
  if (error) return NextResponse.json({ error: "Could not revoke the link. Try again." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
