import { redirect } from "next/navigation";
import Link from "next/link";
import { Sun, LayoutGrid, Coins, Users, LogOut, Settings } from "lucide-react";
import { getSessionContext } from "@/lib/supabase/server";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, member, supabase } = await getSessionContext();
  if (!user) redirect("/login");

  if (!member) {
    return (
      <main className="min-h-dvh flex items-center justify-center px-6">
        <div className="panel max-w-sm p-8 text-center">
          <h1 className="font-title text-2xl mb-2">Finish setting up</h1>
          <p className="text-dim text-sm mb-6">Your account has no agency workspace yet.</p>
          <Link href="/signup" className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm">
            Create workspace
          </Link>
        </div>
      </main>
    );
  }

  const { data: agency } = await supabase.from("agencies").select("name").eq("id", member.agency_id).single();

  return (
    <div className="min-h-dvh flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2">Skip to content</a>
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-[var(--border)] p-4 gap-1">
        <div className="px-2 py-3">
          <p className="font-title text-xl leading-none">Cuedelta</p>
          <p className="text-xs text-faint mt-1 truncate">{agency?.name ?? "Agency"}</p>
        </div>
        <nav className="flex flex-col gap-0.5 mt-2" aria-label="Workspace">
          <Link href="/app" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-dim hover:bg-[var(--panel-raised)] hover:text-[var(--text)] transition">
            <Sun size={16} /> Today
          </Link>
          <Link href="/app/projects" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-dim hover:bg-[var(--panel-raised)] hover:text-[var(--text)] transition">
            <LayoutGrid size={16} /> Projects
          </Link>
          {member.role === "manager" && (
            <Link href="/app/credits" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-dim hover:bg-[var(--panel-raised)] hover:text-[var(--text)] transition">
              <Coins size={16} /> Credits
            </Link>
          )}
          <Link href="/app/team" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-dim hover:bg-[var(--panel-raised)] hover:text-[var(--text)] transition">
            <Users size={16} /> Team
          </Link>
          <Link href="/app/settings" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-dim hover:bg-[var(--panel-raised)] hover:text-[var(--text)] transition">
            <Settings size={16} /> Settings
          </Link>
        </nav>
        <div className="mt-auto flex items-center justify-between px-2">
          <div className="flex items-center gap-2 min-w-0">
            <ThemeToggle />
            <form action="/api/auth/signout" method="post">
              <button className="p-2 rounded-lg text-dim hover:bg-[var(--panel-raised)] transition" aria-label="Log out">
                <LogOut size={16} />
              </button>
            </form>
          </div>
          <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full hairline text-faint">
            {member.role}
          </span>
        </div>
      </aside>
      <div id="main" className="flex-1 min-w-0 flex flex-col">
        {/* mobile top bar */}
        <div className="md:hidden flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5">
          <div className="min-w-0">
            <p className="font-title text-lg leading-none">Cuedelta</p>
            <p className="text-[10px] text-faint truncate">{agency?.name ?? "Agency"}</p>
          </div>
          <nav className="flex items-center gap-1 text-xs" aria-label="Workspace">
            <Link href="/app" className="px-2.5 py-1.5 rounded-lg text-dim">Today</Link>
            <Link href="/app/projects" className="px-2.5 py-1.5 rounded-lg text-dim">Projects</Link>
            {member.role === "manager" && (
              <Link href="/app/credits" className="px-2.5 py-1.5 rounded-lg text-dim">Credits</Link>
            )}
            <Link href="/app/team" className="px-2.5 py-1.5 rounded-lg text-dim">Team</Link>
            <Link href="/app/settings" className="px-2.5 py-1.5 rounded-lg text-dim">Settings</Link>
            <ThemeToggle />
            <form action="/api/auth/signout" method="post">
              <button className="p-1.5 rounded-lg text-dim" aria-label="Log out">
                <LogOut size={15} />
              </button>
            </form>
          </nav>
        </div>
        {children}
      </div>
    </div>
  );
}
