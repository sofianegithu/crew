"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plug, Plus, Trash2, Mail, MessageSquare, Phone } from "lucide-react";

interface Connector { key: string; label: string; matchHint: string; comingSoon: boolean }
interface Integration { id: string; provider: string; status: string; account_label: string; created_at: string }
interface Route { id: string; integration_id: string; project_id: string; match: string }
interface Project { id: string; name: string }

const ICONS: Record<string, typeof Mail> = { gmail: Mail, slack: MessageSquare, whatsapp: Phone };

export function SettingsClient({
  connectors, integrations, routes, projects, isManager,
}: {
  connectors: Connector[]; integrations: Integration[]; routes: Route[]; projects: Project[]; isManager: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [match, setMatch] = useState<Record<string, string>>({});
  const [projectId, setProjectId] = useState<Record<string, string>>({});

  async function connect(provider: string) {
    setBusy(provider);
    const res = await fetch("/api/integrations", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ provider }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (data.redirectUrl) window.location.href = data.redirectUrl;
    else alert(data.error ?? "Could not start the connection");
  }

  async function addRoute(integrationId: string) {
    const m = (match[integrationId] ?? "").trim();
    const p = projectId[integrationId] ?? projects[0]?.id ?? "";
    if (!m || !p) return;
    setBusy(integrationId);
    await fetch("/api/integrations/routes", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ integrationId, projectId: p, match: m }),
    });
    setBusy(null);
    setMatch((s) => ({ ...s, [integrationId]: "" }));
    router.refresh();
  }

  async function removeRoute(id: string) {
    await fetch("/api/integrations/routes", {
      method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  const projectName = (id: string) => projects.find((p) => p.id === id)?.name ?? "Project";

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <h2 className="text-sm font-medium mb-1 flex items-center gap-2"><Plug size={15} /> Channels</h2>
        <p className="text-xs text-dim mb-4">One click to connect. Slack and WhatsApp are next.</p>
        <div className="flex flex-wrap gap-2">
          {connectors.map((c) => {
            const Icon = ICONS[c.key] ?? Plug;
            const connected = integrations.some((i) => i.provider === c.key && i.status === "active");
            return (
              <button
                key={c.key}
                disabled={!isManager || busy !== null || c.comingSoon}
                onClick={() => connect(c.key)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-sm hover:border-[var(--border-strong)] disabled:opacity-40 transition"
              >
                <Icon size={14} />
                {connected ? `Reconnect ${c.label}` : `Connect ${c.label}`}
                {c.comingSoon && <span className="text-xs text-faint">soon</span>}
                {busy === c.key && <span className="text-xs text-faint">...</span>}
              </button>
            );
          })}
        </div>
      </section>

      {integrations.length > 0 && (
        <section className="panel p-6">
          <h2 className="text-sm font-medium mb-4">Connected accounts</h2>
          <div className="space-y-6">
            {integrations.map((i) => {
              const itsRoutes = routes.filter((r) => r.integration_id === i.id);
              return (
                <div key={i.id}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`w-2 h-2 rounded-full ${i.status === "active" ? "bg-[var(--ok)]" : "bg-[var(--warn,var(--danger))]"}`} />
                    <span className="text-sm font-medium capitalize">{i.provider}</span>
                    <span className="text-xs text-dim">{i.account_label || i.status}</span>
                  </div>
                  {itsRoutes.length > 0 && (
                    <ul className="mb-3 space-y-1">
                      {itsRoutes.map((r) => (
                        <li key={r.id} className="flex items-center gap-2 text-sm">
                          <span className="font-num text-xs bg-[var(--bg-soft,var(--border))] px-2 py-0.5 rounded">{r.match}</span>
                          <span className="text-dim text-xs">lands in</span>
                          <span className="text-sm">{projectName(r.project_id)}</span>
                          {isManager && (
                            <button onClick={() => removeRoute(r.id)} className="text-faint hover:text-[var(--danger)] transition" aria-label="Remove route">
                              <Trash2 size={13} />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {isManager && i.status === "active" && projects.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        value={match[i.id] ?? ""}
                        onChange={(e) => setMatch((s) => ({ ...s, [i.id]: e.target.value }))}
                        placeholder={connectors.find((c) => c.key === i.provider)?.matchHint ?? "match"}
                        className="flex-1 min-w-40 bg-transparent border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm outline-none focus:border-[var(--border-strong)]"
                      />
                      <select
                        value={projectId[i.id] ?? projects[0].id}
                        onChange={(e) => setProjectId((s) => ({ ...s, [i.id]: e.target.value }))}
                        className="bg-transparent border border-[var(--border)] rounded-lg px-2 py-1.5 text-sm outline-none"
                      >
                        {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <button
                        onClick={() => addRoute(i.id)}
                        disabled={busy === i.id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-sm disabled:opacity-40"
                      >
                        <Plus size={13} /> Route
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
