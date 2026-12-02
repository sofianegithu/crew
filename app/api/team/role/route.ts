import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers change roles" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const memberId = String(body.memberId ?? "");
  const role = body.role === "manager" ? "manager" : "employee";
  if (memberId === member.id) return NextResponse.json({ error: "You cannot change your own role" }, { status: 400 });
  const { error } = await supabase
    .from("members")
    .update({ role })
    .eq("id", memberId)
    .eq("agency_id", member.agency_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
