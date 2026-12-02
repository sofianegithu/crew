"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEPARTMENT_META } from "@/lib/agents/starter-library";

interface Model {
  id: string;
  label: string;
  tier: string;
  input_usd_per_mtok: number;
  output_usd_per_mtok: number;
}

export function AgentBuilderForm({ projectId, models }: { projectId: string; models: Model[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("custom");
  const [instructions, setInstructions] = useState("");
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const picked = models.find((m) => m.id === modelId);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/projects/${projectId}/agents`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, department, instructions, modelId }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(j.error ?? "Failed");
      return;
    }
    router.replace(`/app/projects/${projectId}`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="panel p-6 space-y-4">
        <div>
          <label htmlFor="aname" className="block text-xs text-dim mb-1">Name</label>
          <input id="aname" required value={name} onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sponsorship Producer"
            className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-base md:text-sm" />
        </div>
        <div>
          <span className="block text-xs text-dim mb-2">Department</span>
          <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Department">
            {Object.entries(DEPARTMENT_META)
              .filter(([k]) => k !== "boss")
              .map(([key, meta]) => (
                <button key={key} type="button" onClick={() => setDepartment(key)} aria-pressed={department === key}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full hairline text-xs transition ${
                    department === key ? "bg-[var(--panel-raised)]" : "opacity-60"
                  }`}>
                  <span className="dept-dot" style={{ ["--dept-color" as string]: meta.hue }} />
                  {meta.label}
                </button>
              ))}
          </div>
        </div>
        <div>
          <label htmlFor="ainst" className="block text-xs text-dim mb-1">Instructions</label>
          <textarea id="ainst" required rows={7} value={instructions} onChange={(e) => setInstructions(e.target.value)}
            placeholder="What does this agent own? What should it always check in memory? How should it write?"
            className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-sm resize-y" />
        </div>
      </div>

      <div className="panel p-6">
        <span className="block text-xs text-dim mb-2">Model</span>
        <div className="space-y-2" role="radiogroup" aria-label="Model">
          {models.map((m) => (
            <button key={m.id} type="button" onClick={() => setModelId(m.id)} aria-pressed={modelId === m.id}
              className={`w-full text-left p-3.5 rounded-xl hairline transition flex items-center justify-between ${
                modelId === m.id ? "bg-[var(--panel-raised)]" : "opacity-60"
              }`}>
              <span>
                <span className="block text-sm font-medium">{m.label}</span>
                <span className="block text-[11px] text-faint capitalize">{m.tier}</span>
              </span>
              <span className="font-num text-xs text-faint">
                {m.input_usd_per_mtok === 0 ? "free tier" : `$${m.input_usd_per_mtok}/$${m.output_usd_per_mtok} per Mtok`}
              </span>
            </button>
          ))}
        </div>
        {picked && (
          <p className="text-[11px] text-faint mt-3">
            Every message shows this model and its credit cost to the team.
          </p>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>}
      <button type="submit" disabled={busy}
        className="px-6 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-medium disabled:opacity-50">
        {busy ? "Creating..." : "Add agent to the crew"}
      </button>
    </form>
  );
}
