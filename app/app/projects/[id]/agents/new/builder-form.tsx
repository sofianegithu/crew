"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEPARTMENT_META } from "@/lib/agents/starter-library";

export function AgentBuilderForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("custom");
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/projects/${projectId}/agents`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, department, instructions }),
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

      {error && <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>}
      <button type="submit" disabled={busy}
        className="px-6 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-medium disabled:opacity-50">
        {busy ? "Creating..." : "Add agent to the crew"}
      </button>
    </form>
  );
}
