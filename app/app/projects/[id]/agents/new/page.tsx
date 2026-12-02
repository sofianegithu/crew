import { notFound } from "next/navigation";
import { getSessionContext } from "@/lib/supabase/server";
import { AgentBuilderForm } from "./builder-form";

export default async function AgentBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, member } = await getSessionContext();
  if (!member || member.role !== "manager") notFound();
  const { data: project } = await supabase.from("projects").select("id, name").eq("id", id).maybeSingle();
  if (!project) notFound();
  const { data: models } = await supabase
    .from("model_registry")
    .select("id, label, tier, input_usd_per_mtok, output_usd_per_mtok")
    .eq("active", true)
    .order("tier");

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto w-full">
      <h1 className="font-title text-4xl mb-1">New agent</h1>
      <p className="text-dim text-sm mb-8">For {project.name}. Give it a department, clear instructions and a model.</p>
      <AgentBuilderForm projectId={id} models={models ?? []} />
    </div>
  );
}
