import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSupabase } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = { title: "Owner dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  // Not signed in is redirected by middleware; anyone else gets a plain 404 so the page does not reveal itself.
  if (!user || !isAdminEmail(user.email)) notFound();
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 md:px-8 py-3 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur">
        <div className="flex items-baseline gap-3 min-w-0">
          <p className="font-title text-xl leading-none">Cuedelta</p>
          <p className="font-num text-[11px] uppercase tracking-widest text-faint">owner</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/app" className="text-sm text-dim hover:text-[var(--text)] px-2">App</Link>
          <ThemeToggle />
        </div>
      </header>
      {children}
    </div>
  );
}
