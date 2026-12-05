"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, LayoutGrid, Wallet, Users, LogOut, Settings } from "lucide-react";
import { Logo } from "@/components/landing/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function AppShell({ agencyName, role, isOwner = false, children }: { agencyName: string; role: string; isOwner?: boolean; children: React.ReactNode }) {
  const path = usePathname() ?? "/app";
  const items = [
    { href: "/app", label: "Today", Icon: Sun, show: true },
    { href: "/app/projects", label: "Projects", Icon: LayoutGrid, show: true },
    { href: "/app/credits", label: "Credits", Icon: Wallet, show: role === "manager" },
    { href: "/app/team", label: "Team", Icon: Users, show: true },
    { href: "/app/settings", label: "Settings", Icon: Settings, show: true },
    { href: "/admin", label: "Owner dashboard", Icon: Settings, show: isOwner },
  ].filter((i) => i.show);
  const active = (h: string) => (h === "/app" ? path === "/app" : path.startsWith(h));

  return (
    <div className="mx mx-stage mx-app min-h-dvh flex relative overflow-x-clip">
      <div aria-hidden="true" className="mx-gridbg absolute inset-x-0 top-0 h-[520px] pointer-events-none" />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2 z-50">Skip to content</a>
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r mx-ln p-4 gap-1 relative sticky top-0 h-dvh backdrop-blur-xl">
        <div className="px-2 py-3">
          <Link href="/app" aria-label="Cuedelta"><Logo /></Link>
          <p className="text-[13px] mx-dim mt-2 truncate">{agencyName}</p>
        </div>
        <nav className="flex flex-col gap-1 mt-2" aria-label="Workspace">
          {items.map(({ href, label, Icon }) => (
            <Link key={href} href={href} data-active={active(href)} className="mx-navlink"><Icon size={17} /> {label}</Link>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between px-1 pt-4">
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <form action="/api/auth/signout" method="post">
              <button className="p-2 rounded-lg hairline mx-dim hover:bg-[var(--mx-card2)] transition" aria-label="Log out"><LogOut size={16} /></button>
            </form>
          </div>
          <span className="text-[12px] font-medium capitalize px-2.5 py-1 rounded-full hairline mx-dim">Role: {role}</span>
        </div>
      </aside>

      <div id="main" className="flex-1 min-w-0 flex flex-col relative pb-20 md:pb-0">
        <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b mx-ln backdrop-blur-xl" style={{ background: "color-mix(in srgb, var(--mx-bg) 80%, transparent)" }}>
          <div className="min-w-0"><Logo /><p className="text-[11px] mx-dim truncate">{agencyName}</p></div>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <form action="/api/auth/signout" method="post"><button className="p-2 rounded-lg hairline mx-dim" aria-label="Log out"><LogOut size={16} /></button></form>
          </div>
        </div>
        {children}
      </div>

      <nav aria-label="Workspace" className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t mx-ln backdrop-blur-xl px-2 pb-[env(safe-area-inset-bottom)]" style={{ background: "color-mix(in srgb, var(--mx-bg) 88%, transparent)" }}>
        <ul className="flex justify-around">
          {items.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link href={href} data-active={active(href)} className="flex flex-col items-center gap-1 px-3 py-2.5 text-[12px] font-medium mx-dim data-[active=true]:text-[var(--mx-acc-text)] data-[active=true]:font-semibold"><Icon size={20} />{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
