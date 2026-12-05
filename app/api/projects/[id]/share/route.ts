import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { makeShareToken } from "@/lib/share";

export const runtime = "nodejs";

/** Create a read-only share link for this project's room. Managers only. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Only managers can share a project" }, { status: 403 });

  const token = makeShareToken(projectId);
  if (!token) return NextResponse.json({ error: "Sharing is not configured" }, { status: 500 });
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  return NextResponse.json({ ok: true, url: `${base}/share/${token}`, expiresInDays: 30 });
}
