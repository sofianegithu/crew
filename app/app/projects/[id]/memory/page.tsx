import { notFound } from "next/navigation";
import { getSessionContext } from "@/lib/supabase/server";
import { MemoryView, type MemoryRow } from "./memory-view";

export default async function MemoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, member } = await getSessionContext();
  if (!member) return null;
  const { data: project } = await supabase.from("projects").select("id, name").eq("id", id).maybeSingle();
  if (!project) notFound();
  const { data: mem } = await supabase
    .from("memory_items")
    .select("id, type, title, content, version, updated_at")
    .eq("project_id", id)
    .order("type")
    .order("title");

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto w-full">
      <h1 className="font-title text-4xl mb-1">Shared memory</h1>
      <p className="text-dim text-sm mb-8">
        {project.name}. Every agent reads this before answering. Changes are versioned.
      </p>
      <MemoryView projectId={id} rows={(mem ?? []) as unknown as MemoryRow[]} isManager={member.role === "manager"} />
    </div>
  );
}
