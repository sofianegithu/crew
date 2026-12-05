import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { hashIp, isConsumerDomain, seatsFor, MAX_NEW_AGENCIES_PER_IP_PER_DAY } from "@/lib/guards";
import { checkSignupEmail, canonicalEmail } from "@/lib/email-guards";

export const runtime = "nodejs";

const PILOT_GRANT_CREDITS = 200;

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
    // Re-check the seat cap at accept time: the plan may have filled up since the invite was sent.
    const { data: inviteAgency } = await admin.from("agencies").select("plan").eq("id", invite.agency_id).single();
    const seats = seatsFor((inviteAgency?.plan as string | undefined) ?? "pilot");
    const { count: memberCount } = await admin
      .from("members")
      .select("id", { count: "exact", head: true })
      .eq("agency_id", invite.agency_id);
    if ((memberCount ?? 0) >= seats) {
      return NextResponse.json({ error: "This workspace's seats are full. Ask its manager about upgrading." }, { status: 403 });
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

  // Free signup abuse guards: verified email, no disposable domains, one free workspace per email domain and per device.
  const confirmedAt = (user as { email_confirmed_at?: string | null }).email_confirmed_at ?? null;
  if (!confirmedAt) {
    return NextResponse.json({ error: "Please verify your email address first, then come back to create your workspace." }, { status: 403 });
  }
  // Atomic signup: if workspace creation is refused or fails, roll back the just-created auth user,
  // so they are never stuck with a login that has no workspace.
  const rollback = () => admin.auth.admin.deleteUser(user.id).catch(() => {});
  const emailCheck = await checkSignupEmail(user.email ?? "");
  if (!emailCheck.ok) { await rollback(); return NextResponse.json({ error: emailCheck.message }, { status: 400 }); }
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = await hashIp(ip);
  const emailDomain = user.email?.split("@")[1]?.toLowerCase() ?? null;
  const [{ count: recent }, { count: domainUsed }] = await Promise.all([
    admin.from("signup_log").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", new Date(Date.now() - 24 * 3600 * 1000).toISOString()),
    emailDomain && !isConsumerDomain(emailDomain)
      ? admin.from("signup_log").select("id", { count: "exact", head: true }).eq("email_domain", emailDomain)
      : Promise.resolve({ count: 0 }),
  ]);
  if ((recent ?? 0) >= MAX_NEW_AGENCIES_PER_IP_PER_DAY) {
    await rollback();
    return NextResponse.json({ error: "Too many new workspaces from this network today. Try again tomorrow." }, { status: 429 });
  }
  if ((domainUsed ?? 0) > 0) {
    await rollback();
    return NextResponse.json({ error: "A free workspace already exists for this email domain. Ask its owner to invite you, or start a paid plan.", code: "signin" }, { status: 409 });
  }
  // Alias dedupe: the same mailbox (gmail dots/plus-tags, plus-tags elsewhere) only gets one free workspace.
  const canonical = canonicalEmail(user.email ?? "");
  const { data: domainMembers } = await admin
    .from("members")
    .select("email")
    .ilike("email", `%@${emailCheck.domain}`)
    .limit(500);
  if ((domainMembers ?? []).some((m) => canonicalEmail(m.email ?? "") === canonical)) {
    await rollback();
    return NextResponse.json({ error: "A free workspace already exists for this email address. Sign in instead, or ask its owner to invite you.", code: "signin" }, { status: 409 });
  }
  const source = /(?:^|;\s*)cd_src=([^;]+)/.exec(req.headers.get("cookie") ?? "")?.[1];
  await admin.from("signup_log").insert({ ip_hash: ipHash, email_domain: user.email?.split("@")[1]?.toLowerCase() ?? null, source: source ? decodeURIComponent(source).slice(0, 60) : "direct" });

  const { data: agency, error: aErr } = await admin
    .from("agencies")
    .insert({ name: agencyName })
    .select("id")
    .single();
  if (aErr || !agency) { await rollback(); return NextResponse.json({ error: aErr?.message ?? "agency failed" }, { status: 500 }); }

  const { error: mErr } = await admin.from("members").insert({
    agency_id: agency.id,
    user_id: user.id,
    role: "manager",
    display_name: displayName,
    email: user.email ?? "",
  });
  if (mErr) { await rollback(); return NextResponse.json({ error: mErr.message }, { status: 500 }); }

  const { error: gErr } = await admin.rpc("grant_credits", {
    p_agency: agency.id,
    p_amount: PILOT_GRANT_CREDITS,
    p_kind: "grant",
    p_note: "Pilot plan starting credits",
  });
  if (gErr) { await rollback(); return NextResponse.json({ error: gErr.message }, { status: 500 }); }

  return NextResponse.json({ ok: true, agencyId: agency.id });
}
