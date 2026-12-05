import { notFound } from "next/navigation";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

type Agency = { id: string; name: string; plan: string; created_at: string };
type MemberRow = { agency_id: string; email: string; role: string; created_at: string };
type RunRow = { agency_id: string; credits_charged: number | null; created_at: string };

/**
 * Platform-owner overview: every workspace, its plan, credits and activity.
 * Gated to the OWNER_EMAIL accounts (comma list), server-side; 404 for everyone else.
 * Read-only, aggregates only - no messages, memory or project content.
 */
export default async function AdminPage() {
  const { user } = await getSessionContext();
  // Comma-separated owner list, set at deploy time - no emails in the repo.
  const owners = (process.env.OWNER_EMAIL ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!user?.email || !owners.includes(user.email.toLowerCase())) notFound();

  const admin = getAdminSupabase();
  const [{ data: agencies }, { data: members }, { data: projects }, { data: balances }, { data: runs }] = await Promise.all([
    admin.from("agencies").select("id, name, plan, created_at").order("created_at", { ascending: false }),
    admin.from("members").select("agency_id, email, role, created_at").order("created_at", { ascending: false }),
    admin.from("projects").select("agency_id"),
    admin.from("credit_balances").select("agency_id, balance"),
    admin.from("runs").select("agency_id, credits_charged, created_at").order("created_at", { ascending: false }).limit(10000),
  ]);

  const projectCount = new Map<string, number>();
  for (const p of projects ?? []) projectCount.set(p.agency_id, (projectCount.get(p.agency_id) ?? 0) + 1);
  const balanceOf = new Map((balances ?? []).map((b) => [b.agency_id, Number(b.balance)]));
  const usedBy = new Map<string, number>();
  const runsBy = new Map<string, number>();
  const lastActive = new Map<string, string>();
  const weekAgo = Date.now() - 7 * 86400_000;
  let creditsWeek = 0;
  for (const r of (runs ?? []) as RunRow[]) {
    usedBy.set(r.agency_id, (usedBy.get(r.agency_id) ?? 0) + (r.credits_charged ?? 0));
    runsBy.set(r.agency_id, (runsBy.get(r.agency_id) ?? 0) + 1);
    if (!lastActive.has(r.agency_id)) lastActive.set(r.agency_id, r.created_at);
    if (Date.parse(r.created_at) >= weekAgo) creditsWeek += r.credits_charged ?? 0;
  }
  const signupsBy = new Map<string, MemberRow[]>();
  for (const m of (members ?? []) as MemberRow[]) {
    const list = signupsBy.get(m.agency_id) ?? [];
    list.push(m);
    signupsBy.set(m.agency_id, list);
  }
  const totalUsers = (members ?? []).length;

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto space-y-6">
      <header>
        <h1 className="font-title text-2xl">Platform overview</h1>
        <p className="text-xs text-faint mt-1">Owner only. Counts and billing facts - no workspace content.</p>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Workspaces", value: String((agencies ?? []).length) },
          { label: "Users", value: String(totalUsers) },
          { label: "Projects", value: String((projects ?? []).length) },
          { label: "Credits used (7d)", value: creditsWeek.toFixed(1) },
        ].map((s) => (
          <div key={s.label} className="panel hairline rounded-2xl p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-faint">{s.label}</p>
            <p className="font-title text-2xl mt-1">{s.value}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-faint">Workspaces</h2>
        {(agencies ?? []).length === 0 && <p className="text-sm text-faint">No workspaces yet.</p>}
        {(agencies as Agency[] | null ?? []).map((a) => {
          const users = signupsBy.get(a.id) ?? [];
          return (
            <div key={a.id} className="panel hairline rounded-2xl p-4 md:p-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="font-medium">{a.name}</p>
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] rounded-full bg-[var(--accent-soft)] text-[var(--accent)] px-2 py-0.5">{a.plan}</span>
                <span className="text-xs text-faint">since {fmt.format(Date.parse(a.created_at))}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4 text-sm">
                <div><p className="text-[10px] uppercase tracking-wide text-faint">Projects</p><p className="font-num">{projectCount.get(a.id) ?? 0}</p></div>
                <div><p className="text-[10px] uppercase tracking-wide text-faint">Agent runs</p><p className="font-num">{runsBy.get(a.id) ?? 0}</p></div>
                <div><p className="text-[10px] uppercase tracking-wide text-faint">Credits used</p><p className="font-num">{(usedBy.get(a.id) ?? 0).toFixed(1)}</p></div>
                <div><p className="text-[10px] uppercase tracking-wide text-faint">Balance</p><p className="font-num">{(balanceOf.get(a.id) ?? 0).toFixed(1)}</p></div>
                <div><p className="text-[10px] uppercase tracking-wide text-faint">Last active</p><p className="text-xs">{lastActive.has(a.id) ? fmt.format(Date.parse(lastActive.get(a.id)!)) : "never"}</p></div>
              </div>
              <ul className="mt-4 space-y-1.5 border-t border-[var(--border)]/60 pt-3">
                {users.map((u) => (
                  <li key={u.email + u.created_at} className="text-xs flex flex-wrap gap-x-2">
                    <span>{u.email}</span>
                    <span className="text-faint capitalize">({u.role})</span>
                    <span className="text-faint">joined {fmt.format(Date.parse(u.created_at))}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
}
