import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionContext } from "@/lib/supabase/server";
import { CommandBar, NeedsYou, WorkingNow, DoneToday, type TodayCard, type WorkingItem, type DoneItem } from "./today-client";

export default async function TodayPage() {
  const { supabase, member } = await getSessionContext();
  if (!member) return null;

  const { data: projects } = await supabase
    .from("projects")
    .select("id, name")
    .eq("agency_id", member.agency_id)
    .order("created_at", { ascending: false });

  const projectIds = (projects ?? []).map((p) => p.id);
  if (projectIds.length === 0) redirect("/app/projects");

  const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);

  const [{ data: cards }, { data: liveRuns }, { data: doneRuns }, { data: decidedCards }, { data: bossAgents }] =
    await Promise.all([
      supabase.from("cards")
        .select("id, project_id, kind, department, severity, title, body, options, recommendation, created_at")
        .eq("agency_id", member.agency_id).eq("status", "open")
        .order("created_at", { ascending: false }).limit(20),
      supabase.from("runs")
        .select("id, project_id, status, created_at, agents(name)")
        .eq("agency_id", member.agency_id).in("status", ["queued", "running"])
        .order("created_at", { ascending: false }).limit(10),
      supabase.from("runs")
        .select("id, project_id, finished_at, agents(name)")
        .eq("agency_id", member.agency_id).eq("status", "done")
        .gte("finished_at", dayStart.toISOString())
        .order("finished_at", { ascending: false }).limit(6),
      supabase.from("cards")
        .select("id, title, status, decided_at")
        .eq("agency_id", member.agency_id).neq("status", "open")
        .gte("decided_at", dayStart.toISOString())
        .order("decided_at", { ascending: false }).limit(6),
      supabase.from("agents").select("id, project_id").eq("agency_id", member.agency_id).eq("department", "boss"),
    ]);

  const projectName = new Map((projects ?? []).map((p) => [p.id, p.name]));
  const bossByProject: Record<string, string> = {};
  for (const a of bossAgents ?? []) if (!bossByProject[a.project_id]) bossByProject[a.project_id] = a.id;

  const todayCards: TodayCard[] = (cards ?? []).map((c) => ({
    ...(c as Omit<TodayCard, "project_name">),
    project_name: projectName.get(c.project_id) ?? "Project",
  }));

  const working: WorkingItem[] = (liveRuns ?? []).map((r) => ({
    id: r.id,
    project_id: r.project_id,
    project_name: projectName.get(r.project_id) ?? "Project",
    agent_name: (r.agents as unknown as { name: string } | null)?.name ?? "Agent",
    status: r.status,
    created_at: r.created_at,
  }));

  const done: DoneItem[] = [
    ...(decidedCards ?? []).map((c) => ({ id: `c-${c.id}`, text: `You ${c.status}: "${c.title}"`, at: c.decided_at ?? "" })),
    ...(doneRuns ?? []).map((r) => ({
      id: `r-${r.id}`,
      text: `${(r.agents as unknown as { name: string } | null)?.name ?? "An agent"} finished a run in ${projectName.get(r.project_id) ?? "a project"}`,
      at: r.finished_at ?? "",
    })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto w-full">
      <header className="mb-8">
        <h1 className="font-title text-4xl">Today</h1>
        <p className="text-dim text-sm mt-1" suppressHydrationWarning>
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          {" · "}
          {(projects ?? []).length === 1 ? (projects ?? [])[0].name : `${(projects ?? []).length} projects`}
        </p>
      </header>

      <CommandBar
        projects={(projects ?? []).filter((p) => bossByProject[p.id]).map((p) => ({ id: p.id, name: p.name }))}
        bossByProject={bossByProject}
      />

      <h2 className="text-xs uppercase tracking-widest text-faint mt-10 mb-3">
        Needs you{todayCards.length > 0 ? ` · ${todayCards.length}` : ""}
      </h2>
      <NeedsYou cards={todayCards} isManager={member.role === "manager"} />

      <h2 className="text-xs uppercase tracking-widest text-faint mt-10 mb-3">Working now</h2>
      <WorkingNow items={working} />

      <h2 className="text-xs uppercase tracking-widest text-faint mt-10 mb-3">Done today</h2>
      <DoneToday items={done} />

      <p className="text-xs text-faint mt-12">
        Looking for the full list? <Link href="/app/projects" className="underline">All projects</Link>
      </p>
    </div>
  );
}
