import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/** Manager decision on a card: approve, revise, dismiss, accept. */
export async function POST(req: Request, { params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers decide cards" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const action = String(body.action ?? "");
  const statusMap: Record<string, string> = { approve: "approved", revise: "revised", dismiss: "dismissed", accept: "accepted" };
  const status = statusMap[action];
  if (!status) return NextResponse.json({ error: "Unknown action" }, { status: 400 });

  const { data: card } = await supabase
    .from("cards")
    .update({ status, decided_by: member.id, decided_at: new Date().toISOString() })
    .eq("id", cardId)
    .eq("agency_id", member.agency_id)
    .eq("status", "open")
    .select("id, project_id, title, kind, status")
    .single();
  if (!card) return NextResponse.json({ error: "Card not found or already decided" }, { status: 404 });

  const admin = getAdminSupabase();
  await admin.from("events").insert({
    agency_id: member.agency_id,
    project_id: card.project_id,
    kind: "system",
    body: `${member.display_name || "A manager"} ${action}d: "${card.title}"`,
  });
  return NextResponse.json({ ok: true, status });
}

/** Undo within the window: back to open. */
export async function DELETE(req: Request, { params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers decide cards" }, { status: 403 });

  const { data: card } = await supabase.from("cards").select("id, decided_at, status").eq("id", cardId).single();
  if (!card || card.status === "open") return NextResponse.json({ error: "Nothing to undo" }, { status: 400 });
  const age = Date.now() - new Date(card.decided_at ?? 0).getTime();
  if (age > 10_000) return NextResponse.json({ error: "Undo window passed" }, { status: 400 });

  await supabase.from("cards").update({ status: "open", decided_by: null, decided_at: null }).eq("id", cardId);
  return NextResponse.json({ ok: true, status: "open" });
}
