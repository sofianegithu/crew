import { notFound } from "next/navigation";
import { getSessionContext } from "@/lib/supabase/server";
import { CardsBoard, type BoardCard } from "./cards-board";

export default async function CardsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, member } = await getSessionContext();
  if (!member) return null;
  const { data: project } = await supabase.from("projects").select("id, name").eq("id", id).maybeSingle();
  if (!project) notFound();
  const { data: cards } = await supabase
    .from("cards")
    .select("id, kind, department, severity, title, body, options, recommendation, status, created_at")
    .eq("project_id", id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto w-full">
      <h1 className="font-title text-4xl mb-1">Cards</h1>
      <p className="text-dim text-sm mb-8">{project.name} - decisions, risk flags and ideas from the Boss and the team.</p>
      <CardsBoard projectId={id} cards={(cards ?? []) as BoardCard[]} isManager={member.role === "manager"} />
    </div>
  );
}
