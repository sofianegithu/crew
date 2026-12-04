import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionContext } from "@/lib/supabase/server";
import { AppShell } from "@/components/app/shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, member, supabase } = await getSessionContext();
  if (!user) redirect("/login");

  if (!member) {
    return (
      <main className="mx mx-stage mx-app min-h-dvh flex items-center justify-center px-6">
        <div className="panel max-w-sm p-8 text-center">
          <h1 className="font-title text-2xl mb-2">Finish setting up</h1>
          <p className="text-dim text-sm mb-6">Your account has no agency workspace yet.</p>
          <Link href="/signup" className="mx-btn">
            Create workspace
          </Link>
        </div>
      </main>
    );
  }

  const { data: agency } = await supabase.from("agencies").select("name").eq("id", member.agency_id).single();

  return <AppShell agencyName={agency?.name ?? "Agency"} role={member.role} isOwner={(process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes((user.email ?? "").toLowerCase())}>{children}</AppShell>;
}
