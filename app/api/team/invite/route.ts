import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers invite people" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
  const role = body.role === "manager" ? "manager" : "employee";
  if (!email || !email.includes("@")) return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  const { error } = await supabase
    .from("agency_invites")
    .insert({ agency_id: member.agency_id, email, role, invited_by: member.id });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
