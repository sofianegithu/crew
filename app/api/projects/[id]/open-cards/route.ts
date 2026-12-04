import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** Open cards for a project, for the in-chat approval tray. RLS limits this to the member's agency. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { data } = await supabase
    .from("cards")
    .select("id, kind, title, body, severity, recommendation")
    .eq("project_id", id)
    .eq("agency_id", member.agency_id)
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(5);
  return NextResponse.json({ cards: data ?? [] });
}
