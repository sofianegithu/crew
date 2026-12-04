import Link from "next/link";
import { CommandBar, NeedsYou, WorkingNow, DoneToday, type TodayCard, type WorkingItem, type DoneItem } from "@/app/app/today-client";

const h2 = "text-[13px] font-semibold tracking-wide text-[color-mix(in_srgb,var(--mx-fg)_88%,transparent)] mt-10 mb-4 flex items-center gap-2";

export function TodayView({ dateLabel, projectLabel, projects, bossByProject, cards, working, done, isManager }: {
  dateLabel: string; projectLabel: string; projects: { id: string; name: string }[]; bossByProject: Record<string, string>;
  cards: TodayCard[]; working: WorkingItem[]; done: DoneItem[]; isManager: boolean;
}) {
  return (
    <div className="px-5 py-8 md:p-10 max-w-6xl mx-auto w-full relative">
      <header className="mb-8">
        <p className="text-[13px] font-medium mx-acc" suppressHydrationWarning>{dateLabel} · {projectLabel}</p>
        <h1 className="text-5xl md:text-6xl font-semibold tracking-[-0.045em] leading-none mt-2">Today</h1>
        <p className="mx-dim mt-3">{cards.length > 0 ? `${cards.length} ${cards.length === 1 ? "thing needs" : "things need"} you` : "Nothing needs you"}{working.length > 0 ? ` · ${working.length} working now` : ""}</p>
      </header>
      <CommandBar projects={projects} bossByProject={bossByProject} />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-x-10 items-start">
        <section>
          <h2 className={h2}>Needs you{cards.length > 0 && <span className="px-2 py-0.5 rounded-full bg-[var(--mx-acc)] text-white text-[12px]">{cards.length}</span>}</h2>
          <NeedsYou cards={cards} isManager={isManager} />
        </section>
        <aside>
          <h2 className={h2}>Working now</h2>
          <WorkingNow items={working} />
          <h2 className={h2}>Done today</h2>
          <DoneToday items={done} />
        </aside>
      </div>
      <p className="text-sm mx-dim mt-12">Looking for the full list? <Link href="/app/projects" className="underline">All projects</Link></p>
    </div>
  );
}
