import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { seatsFor } from "@/lib/guards";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers invite people" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
  const role = body.role === "manager" ? "manager" : "employee";
  if (!email || !email.includes("@")) return NextResponse.json({ error: "Valid email required" }, { status: 400 });

  // Seat limit per plan (matches the pricing page): members + open invites count.
  const admin = getAdminSupabase();
  const { data: agencyRow } = await admin.from("agencies").select("plan").eq("id", member.agency_id).single();
  const seats = seatsFor((agencyRow?.plan as string | undefined) ?? "pilot");
  const [{ count: members }, { count: openInvites }] = await Promise.all([
    admin.from("members").select("id", { count: "exact", head: true }).eq("agency_id", member.agency_id),
    admin.from("agency_invites").select("id", { count: "exact", head: true }).eq("agency_id", member.agency_id).is("accepted_at", null),
  ]);
  if ((members ?? 0) + (openInvites ?? 0) >= seats) {
    return NextResponse.json({ error: `Your plan includes ${seats} seat${seats === 1 ? "" : "s"}. Extra seats are coming soon; for now, upgrade for more.` }, { status: 403 });
  }

  const { error } = await supabase
    .from("agency_invites")
    .insert({ agency_id: member.agency_id, email, role, invited_by: member.id });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
