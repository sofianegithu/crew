import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { drainJobs, enqueueBossTick } from "@/lib/jobs/drain";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const runtime = "nodejs";
export const maxDuration = 60;

const MENTION_RE = /@(creative|budget|runofshow|clientcomms|boss|[a-z][a-z0-9 _-]{1,30})/gi;

/** Post a human message to the team room; wake the addressed agents. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const text = String(body.body ?? "").trim().slice(0, 4000);
  const targetAgentId = body.agentId ? String(body.agentId) : null;
  if (!text) return NextResponse.json({ error: "Message is empty" }, { status: 400 });

  // simple throttle: 20 room messages per member per minute
  const { count } = await supabase
    .from("events")
    .select("id", { count: "exact", head: true })
    .eq("project_id", projectId)
    .eq("kind", "message")
    .eq("author_member", member.id)
    .gt("created_at", new Date(Date.now() - 60_000).toISOString());
  if ((count ?? 0) >= 20) {
    return NextResponse.json({ error: "Slow down - 20 messages per minute max." }, { status: 429 });
  }

  // membership in this project (managers see all)
  const { data: pm } = await supabase
    .from("project_members")
    .select("department")
    .eq("project_id", projectId)
    .eq("member_id", member.id)
    .maybeSingle();
  if (!pm && member.role !== "manager") {
    return NextResponse.json({ error: "You are not in this project" }, { status: 403 });
  }

  const mentions = [...text.matchAll(MENTION_RE)].map((m) => m[1].toLowerCase().trim());

  const { data: event, error: eErr } = await supabase
    .from("events")
    .insert({
      agency_id: member.agency_id,
      project_id: projectId,
      kind: "message",
      author_member: member.id,
      department: pm?.department ?? null,
      body: text,
      mentions,
    })
    .select("id")
    .single();
  if (eErr || !event) return NextResponse.json({ error: eErr?.message ?? "post failed" }, { status: 500 });

  // decide which agents wake up
  const admin = getAdminSupabase();
  const { data: agents } = await admin
    .from("agents")
    .select("id, name, department")
    .eq("project_id", projectId);

  const wake = new Set<string>();
  if (targetAgentId) wake.add(targetAgentId);
  for (const a of agents ?? []) {
    if (a.department === "boss") continue;
    if (
      mentions.includes(a.department) ||
      mentions.includes(a.name.toLowerCase()) ||
      mentions.some((m) => a.name.toLowerCase().startsWith(m))
    ) {
      wake.add(a.id);
    }
  }
  // default: if a project has exactly one department agent, messages go to it
  const deptAgents = (agents ?? []).filter((a) => a.department !== "boss");
  if (wake.size === 0 && deptAgents.length === 1) wake.add(deptAgents[0].id);

  const boss = (agents ?? []).find((a) => a.department === "boss");
  for (const agentId of wake) {
    await admin.from("jobs").insert({
      kind: "agent_run",
      payload: { projectId, agentId, triggerEventId: event.id, depth: 0 },
    });
  }
  if (boss) {
    await admin.from("jobs").insert({
      kind: "boss_tick",
      payload: { projectId, bossAgentId: boss.id },
      run_after: new Date(Date.now() + 20_000).toISOString(),
    });
  }

  await enqueueBossTick(projectId);
  // drain in the background of this request (Cloudflare waitUntil keeps it alive)
  try {
    const { ctx } = await getCloudflareContext({ async: true });
    ctx.waitUntil(drainJobs(10));
  } catch {
    void drainJobs(10); // local dev fallback
  }

  return NextResponse.json({ ok: true, eventId: event.id, waking: wake.size });
}

/** Latest room events (polling fallback for realtime). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const after = Number(new URL(req.url).searchParams.get("after") ?? 0);
  let q = supabase
    .from("events")
    .select("id, kind, department, body, author_member, author_agent, citations, mentions, blocks, created_at")
    .eq("project_id", projectId)
    .order("id", { ascending: false })
    .limit(100);
  if (after > 0) q = q.gt("id", after);
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // An open room polls this route; piggyback a small drain so queued handoff
  // jobs keep flowing even after the original request's waitUntil window ends.
  try {
    const { ctx } = getCloudflareContext();
    ctx.waitUntil(drainJobs(3));
  } catch {
    void drainJobs(3);
  }
  return NextResponse.json({ events: (data ?? []).reverse() });
}
