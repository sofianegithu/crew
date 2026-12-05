import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { drainJobs, enqueueBossTick } from "@/lib/jobs/drain";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { pickDebateParticipants, estimateDebateCredits } from "@/lib/agents/debate";
import { hireApprovedAgent } from "@/lib/agents/dispatch";
import { modelsForPlan } from "@/lib/llm/router";
import type { RegistryModel } from "@/lib/llm/adapter";

export const runtime = "nodejs";
export const maxDuration = 60;

const MENTION_RE = /@(creative|budget|runofshow|clientcomms|boss|[a-z][a-z0-9 _-]{1,30})/gi;

/** Post a human message to the team room; wake the addressed agents. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const { supabase, user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  if (String(body.body ?? "").trim().length > 4000) {
    return NextResponse.json({ error: "Messages are 4,000 characters max. Split it into two sends." }, { status: 400 });
  }
  const text = String(body.body ?? "").trim();
  const targetAgentId = body.agentId ? String(body.agentId) : null;
  if (!text) return NextResponse.json({ error: "Message is empty" }, { status: 400 });

  // throttle (20 room messages per member per minute), project membership and the agent list: one parallel round trip
  const admin = getAdminSupabase();
  const [{ count }, { data: pm }, { data: agents }] = await Promise.all([
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("project_id", projectId)
      .eq("kind", "message")
      .eq("author_member", member.id)
      .gt("created_at", new Date(Date.now() - 60_000).toISOString()),
    supabase.from("project_members").select("department").eq("project_id", projectId).eq("member_id", member.id).maybeSingle(),
    admin.from("agents").select("id, name, department").eq("project_id", projectId),
  ]);
  if ((count ?? 0) >= 20) {
    return NextResponse.json({ error: "Slow down - 20 messages per minute max." }, { status: 429 });
  }
  if (!pm && member.role !== "manager") {
    return NextResponse.json({ error: "You are not in this project" }, { status: 403 });
  }

  const mentions = [...text.matchAll(MENTION_RE)].map((m) => m[1].toLowerCase().trim());

  const { data: bossAgent } = await admin.from("agents").select("id, model_id").eq("project_id", projectId).eq("department", "boss").maybeSingle();

  // Debate mode: "debate <topic>" (optionally addressed to @boss) posts a costed
  // approval card. The debate runs only after a manager approves that card.
  const debateMatch = text.match(/^(?:@boss\s+)?(?:\/?debate)[\s:]+(.+)/i);
  if (debateMatch && bossAgent) {
    const topic = debateMatch[1].trim().slice(0, 300);
    if (topic.length < 3) return NextResponse.json({ error: "Say what the team should debate." }, { status: 400 });
    const participants = pickDebateParticipants(agents ?? [], topic);
    if (participants.length < 2) return NextResponse.json({ error: "A debate needs at least 2 agents on the project." }, { status: 400 });
    const { data: modelRow } = await admin.from("model_registry")
      .select("id, provider, model_id, tier, input_usd_per_mtok, output_usd_per_mtok, credit_markup")
      .eq("id", bossAgent.model_id).single();
    const { data: agencyRow } = await admin.from("agencies").select("plan").eq("id", member.agency_id).single();
    const chain = await modelsForPlan(admin, (agencyRow?.plan as string | undefined) ?? "pilot", modelRow as RegistryModel);
    const estimate = estimateDebateCredits(chain[0], participants.length);
    const calls = participants.length * 2 + 1;
    await admin.from("events").insert({
      agency_id: member.agency_id, project_id: projectId, kind: "agent_output",
      author_agent: bossAgent.id, department: "boss",
      body: `A team debate on "${topic}" - ${participants.map((p) => p.name).join(", ")} take positions (2 rounds, capped length), then I settle it with one recommendation. ${calls} metered replies in total.`,
      blocks: [{ type: "approval", title: `Team debate: ${topic.slice(0, 60)}`, detail: `${participants.length} agents x 2 rounds + Boss synthesis. Each reply is metered at real cost and shown in the room; the estimate is the worst case.`, effect: "spend", cost: `~${estimate} credits max` }],
      citations: [JSON.stringify({ debate: { topic, participants: participants.map((p) => p.id) } })],
    });
    return NextResponse.json({ ok: true, debateProposed: true, estimate, participants: participants.length });
  }

  // Approval answers that trigger server-side work (debate start, specialist hire).
  const approveDebate = text.match(/^Approved:\s*Team debate:\s*(.+)$/i);
  if (approveDebate && member.role === "manager") {
    const { data: cardEvents } = await admin.from("events").select("citations")
      .eq("project_id", projectId).eq("kind", "agent_output").order("id", { ascending: false }).limit(30);
    for (const e of cardEvents ?? []) {
      try {
        const p = JSON.parse(e.citations?.[0] ?? "");
        if (p.debate && approveDebate[1].toLowerCase().startsWith(p.debate.topic.slice(0, 40).toLowerCase())) {
          await admin.from("events").insert({
            agency_id: member.agency_id, project_id: projectId, kind: "system",
            body: `Debate started: ${p.debate.topic.slice(0, 120)} (${p.debate.participants.length} agents, 2 rounds)`,
          });
          await admin.from("jobs").insert({ kind: "debate_step", payload: { projectId, topic: p.debate.topic, participants: p.debate.participants, step: 0 } });
          break;
        }
      } catch { /* not a debate card */ }
    }
  }
  const approveHire = text.match(/^Approved:\s*Hire\s+(.+)$/i);
  if (approveHire && member.role === "manager") {
    const name = approveHire[1].trim().slice(0, 60);
    const res = await hireApprovedAgent(projectId, name, member.id);
    if (!res.ok) {
      await admin.from("events").insert({
        agency_id: member.agency_id, project_id: projectId, kind: "system",
        body: `Could not hire ${name}: ${res.error}`,
      });
    }
  }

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
  // Nothing addressed to anyone: the Boss reads the ask and delegates visibly.
  if (wake.size === 0 && bossAgent && !approveDebate && !approveHire) {
    await admin.from("jobs").insert({
      kind: "boss_dispatch",
      payload: { projectId, bossAgentId: bossAgent.id, triggerEventId: event.id },
    });
  }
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
