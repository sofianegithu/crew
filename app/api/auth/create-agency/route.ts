import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const PILOT_GRANT_CREDITS = 500;

/**
 * After supabase.auth.signUp on the client: create the agency + first manager
 * (or accept an invite) atomically with the service role. RLS keeps direct
 * inserts locked down; this route is the only way in.
 */
export async function POST(req: Request) {
  const supabase = await getServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const displayName = String(body.displayName ?? "").slice(0, 120);
  const inviteToken = body.inviteToken ? String(body.inviteToken) : null;
  const admin = getAdminSupabase();

  const { data: existing } = await admin.from("members").select("id").eq("user_id", user.id).maybeSingle();
  if (existing) return NextResponse.json({ ok: true, already: true });

  if (inviteToken) {
    const { data: invite } = await admin
      .from("agency_invites")
      .select("id, agency_id, role, email, accepted_at")
      .eq("token", inviteToken)
      .maybeSingle();
    if (!invite || invite.accepted_at) {
      return NextResponse.json({ error: "Invite is invalid or already used" }, { status: 400 });
    }
    if (invite.email && user.email && invite.email.toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json({ error: "This invite was sent to a different email" }, { status: 400 });
    }
    const { error: mErr } = await admin.from("members").insert({
      agency_id: invite.agency_id,
      user_id: user.id,
      role: invite.role,
      display_name: displayName,
      email: user.email ?? "",
    });
    if (mErr) return NextResponse.json({ error: mErr.message }, { status: 500 });
    await admin.from("agency_invites").update({ accepted_at: new Date().toISOString() }).eq("id", invite.id);
    return NextResponse.json({ ok: true, agencyId: invite.agency_id });
  }

  const agencyName = String(body.agencyName ?? "").trim().slice(0, 120);
  if (!agencyName) return NextResponse.json({ error: "Agency name is required" }, { status: 400 });

  const { data: agency, error: aErr } = await admin
    .from("agencies")
    .insert({ name: agencyName })
    .select("id")
    .single();
  if (aErr || !agency) return NextResponse.json({ error: aErr?.message ?? "agency failed" }, { status: 500 });

  const { error: mErr } = await admin.from("members").insert({
    agency_id: agency.id,
    user_id: user.id,
    role: "manager",
    display_name: displayName,
    email: user.email ?? "",
  });
  if (mErr) return NextResponse.json({ error: mErr.message }, { status: 500 });

  const { error: gErr } = await admin.rpc("grant_credits", {
    p_agency: agency.id,
    p_amount: PILOT_GRANT_CREDITS,
    p_kind: "grant",
    p_note: "Pilot plan starting credits",
  });
  if (gErr) return NextResponse.json({ error: gErr.message }, { status: 500 });

  return NextResponse.json({ ok: true, agencyId: agency.id });
}
