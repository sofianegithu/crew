import { notFound } from "next/navigation";
import { verifyShareToken } from "@/lib/share";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public read-only view of a project room, opened through a share link. */
export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const verified = verifyShareToken(token);
  if (!verified) notFound();

  const admin = getAdminSupabase();
  const { data: epochRow } = await admin.from("app_config").select("value").eq("key", `share_epoch_${verified.projectId}`).maybeSingle();
  if ((Number(epochRow?.value ?? 0) || 0) !== verified.epoch) notFound(); // link was revoked
  const { data: project } = await admin
    .from("projects")
    .select("id, name, event_type, created_at")
    .eq("id", verified.projectId)
    .maybeSingle();
  if (!project) notFound();

  const [{ data: events }, { data: agents }] = await Promise.all([
    admin
      .from("events")
      .select("id, kind, body, department, author_member, author_agent, blocks, created_at")
      .eq("project_id", project.id)
      .in("kind", ["message", "agent_output"])
      .order("id", { ascending: true })
      .limit(200),
    admin.from("agents").select("id, name").eq("project_id", project.id),
  ]);
  const agentName = new Map((agents ?? []).map((a) => [a.id, a.name as string]));

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <p className="text-xs text-faint uppercase tracking-wide mb-1">Shared project - read only</p>
        <h1 className="font-title text-3xl mb-1">{project.name}</h1>
        <p className="text-sm text-dim mb-8 capitalize">{String(project.event_type ?? "").replaceAll("_", " ")}</p>

        <div className="space-y-5">
          {(events ?? []).map((e) => {
            if (e.kind === "system") {
              return (
                <p key={e.id} className="text-center text-xs text-faint">
                  {e.body.slice(0, 300)}
                </p>
              );
            }
            const isAgent = !!e.author_agent;
            const who = isAgent ? agentName.get(e.author_agent as string) ?? "Agent" : "Team";
            const fileBlock = Array.isArray(e.blocks)
              ? (e.blocks as { type?: string; name?: string; size?: number }[]).find((b) => b?.type === "file")
              : null;
            return (
              <article key={e.id}>
                <header className="flex items-baseline gap-2">
                  <span className="text-sm font-medium">{who}</span>
                  <span className="text-[10px] text-faint">
                    {new Date(e.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" })}
                  </span>
                </header>
                {fileBlock ? (
                  <p className="text-sm mt-1 text-dim">
                    Attached a file: {fileBlock?.name ?? "document"}
                    {fileBlock?.size ? ` (${Math.max(1, Math.round(Number(fileBlock.size) / 1024))} KB)` : ""}
                  </p>
                ) : (
                  <p className="text-sm mt-1 whitespace-pre-wrap break-words leading-relaxed">{e.body.slice(0, 2000)}</p>
                )}
              </article>
            );
          })}
          {(events ?? []).length === 0 && <p className="text-sm text-dim">Nothing in this room yet.</p>}
        </div>

        <footer className="mt-12 pt-6 border-t border-[var(--border)] text-xs text-faint">
          Read-only view shared by the agency. Powered by Cuedelta, built by Eventech LLC.
        </footer>
      </div>
    </main>
  );
}
