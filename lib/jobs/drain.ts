import { getAdminSupabase } from "@/lib/supabase/admin";
import { runAgent } from "@/lib/agents/runner";
import { runBossReview } from "@/lib/agents/boss";
import { runBossDispatch } from "@/lib/agents/dispatch";
import { runDebateStep } from "@/lib/agents/debate";
import { maybeEnqueueSelfTune, runSelfTune } from "@/lib/agents/self-tune";

export const DRAIN_BATCH = 6;

/** Drain queued jobs. Runs inside a route handler's waitUntil after each enqueue. */
export async function drainJobs(limit = DRAIN_BATCH): Promise<number> {
  const admin = getAdminSupabase();
  // Recover jobs whose drainer died mid-run (e.g. a waitUntil window ended).
  await admin
    .from("jobs")
    .update({ status: "queued" })
    .eq("status", "running")
    .lt("locked_at", new Date(Date.now() - 120_000).toISOString());
  let processed = 0;
  for (let i = 0; i < limit; i++) {
    const { data: job } = await admin
      .from("jobs")
      .select("id, kind, payload, attempts")
      .eq("status", "queued")
      .lte("run_after", new Date().toISOString())
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (!job) break;

    const { data: locked } = await admin
      .from("jobs")
      .update({ status: "running", locked_at: new Date().toISOString(), attempts: job.attempts + 1 })
      .eq("id", job.id)
      .eq("status", "queued")
      .select("id")
      .maybeSingle();
    if (!locked) continue; // another drainer took it

    try {
      if (job.kind === "agent_run") {
        await runAgent(job.payload as never);
        const pl = job.payload as { projectId?: string; agentId?: string };
        if (pl.projectId) await enqueueBossTick(pl.projectId);
        if (pl.agentId) await maybeEnqueueSelfTune(admin, pl.agentId);
      } else if (job.kind === "boss_tick") {
        await runBossReview(job.payload as never);
      } else if (job.kind === "boss_dispatch") {
        await runBossDispatch(job.payload as never);
      } else if (job.kind === "debate_step") {
        await runDebateStep(job.payload as never);
      } else if (job.kind === "self_tune") {
        await runSelfTune(job.payload as never);
      }
      await admin.from("jobs").update({ status: "done", finished_at: new Date().toISOString() }).eq("id", job.id);
    } catch (e) {
      const retryable = (job.attempts ?? 0) < 2;
      await admin
        .from("jobs")
        .update(
          retryable
            ? { status: "queued", run_after: new Date(Date.now() + 30_000 * (job.attempts + 1)).toISOString() }
            : { status: "failed", finished_at: new Date().toISOString() }
        )
        .eq("id", job.id);
      // Surface permanent agent failures in the room instead of failing silently.
      if (!retryable && job.kind === "agent_run") {
        const p = job.payload as { projectId?: string; agentId?: string };
        if (p.projectId && p.agentId) {
          const { data: agent } = await admin
            .from("agents")
            .select("agency_id, name, department")
            .eq("id", p.agentId)
            .maybeSingle();
          if (agent) {
            await admin.from("events").insert({
              agency_id: agent.agency_id,
              project_id: p.projectId,
              kind: "system",
              department: agent.department,
              body: `${agent.name} hit an error and skipped a reply. Mention it again to retry.`,
            });
          }
        }
      }
    }
    processed++;
  }
  return processed;
}

export async function enqueueJob(kind: string, payload: unknown): Promise<void> {
  const admin = getAdminSupabase();
  await admin.from("jobs").insert({ kind, payload: payload as Record<string, unknown> });
}

/** Schedule one boss review for a project, deduped and slightly delayed to batch bursts. */
export async function enqueueBossTick(projectId: string): Promise<void> {
  const admin = getAdminSupabase();
  const { data: boss } = await admin
    .from("agents")
    .select("id")
    .eq("project_id", projectId)
    .eq("department", "boss")
    .maybeSingle();
  if (!boss) return;
  const { data: pending } = await admin
    .from("jobs")
    .select("id")
    .eq("kind", "boss_tick")
    .in("status", ["queued", "running"])
    .contains("payload", { projectId })
    .limit(1);
  if (pending?.length) return;
  await admin.from("jobs").insert({
    kind: "boss_tick",
    payload: { projectId, bossAgentId: boss.id },
    run_after: new Date(Date.now() + 20_000).toISOString(),
  });
}
