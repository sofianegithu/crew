import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/**
 * Email-marketing stats ingest for the email agent. Header: x-marketing-secret = MARKETING_API_SECRET.
 *
 * POST { event: "sent",    campaign, recipient_email, subject?, step? }
 * POST { event: "bounce",  recipient_email, campaign?, bounce_type?: "hard" | "soft" }
 * POST { event: "reply",   recipient_email, campaign?, sentiment?: "positive" | "neutral" | "negative" | "auto" }
 * POST { event: "optout",  recipient_email, campaign? }
 * GET  ?email=a@b.com  ->  { suppressed: boolean }   (true after an opt-out or a hard bounce; check before every send)
 */
function authed(req: Request) {
  const s = process.env.MARKETING_API_SECRET;
  return !!s && req.headers.get("x-marketing-secret") === s;
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const email = new URL(req.url).searchParams.get("email")?.trim().toLowerCase() ?? "";
  if (!EMAIL.test(email)) return NextResponse.json({ error: "email required" }, { status: 400 });
  const admin = getAdminSupabase();
  const { count } = await admin
    .from("marketing_messages")
    .select("id", { count: "exact", head: true })
    .eq("recipient_email", email)
    .or("opted_out_at.not.is.null,bounce_type.eq.hard");
  return NextResponse.json({ suppressed: (count ?? 0) > 0 });
}

export async function POST(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = await req.json().catch(() => null);
  const email = String(b?.recipient_email ?? "").trim().toLowerCase();
  if (!b || !EMAIL.test(email)) return NextResponse.json({ error: "recipient_email required" }, { status: 400 });
  const campaign = b.campaign ? String(b.campaign).slice(0, 80) : undefined;
  const admin = getAdminSupabase();
  const now = new Date().toISOString();

  if (b.event === "sent") {
    if (!campaign) return NextResponse.json({ error: "campaign required" }, { status: 400 });
    const { error } = await admin.from("marketing_messages").insert({
      campaign, recipient_email: email, subject: b.subject ? String(b.subject).slice(0, 200) : null,
      step: Number.isInteger(b.step) && b.step > 0 ? b.step : 1, status: "sent", sent_at: now,
    });
    return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
  }

  const patches: Record<string, Record<string, unknown>> = {
    bounce: { status: "bounced", bounced_at: now, bounce_type: b.bounce_type === "soft" ? "soft" : "hard" },
    reply: { replied_at: now, reply_sentiment: ["positive", "neutral", "negative", "auto"].includes(b.sentiment) ? b.sentiment : "neutral" },
    optout: { opted_out_at: now },
  };
  const patch = patches[String(b.event)];
  if (!patch) return NextResponse.json({ error: "unknown event" }, { status: 400 });

  // Apply to the most recent message for this recipient (and campaign when given).
  let q = admin.from("marketing_messages").select("id").eq("recipient_email", email).order("created_at", { ascending: false }).limit(1);
  if (campaign) q = q.eq("campaign", campaign);
  const { data } = await q;
  const id = data?.[0]?.id;
  if (!id) return NextResponse.json({ error: "no matching sent message" }, { status: 404 });
  const { error } = await admin.from("marketing_messages").update(patch).eq("id", id);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}
