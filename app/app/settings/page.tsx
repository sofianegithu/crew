import { getSessionContext } from "@/lib/supabase/server";
import { CONNECTORS } from "@/lib/connectors";
import { SettingsClient } from "./settings-client";
import { ProviderKeys } from "./provider-keys";
import { isSelfHosted } from "@/lib/deployment";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ connect?: string }>;
}) {
  const { supabase, member } = await getSessionContext();
  if (!member) return null;
  const { connect } = await searchParams;

  const [{ data: integrations }, { data: projects }] = await Promise.all([
    supabase
      .from("integrations")
      .select("id, provider, status, account_label, created_at")
      .eq("agency_id", member.agency_id)
      .order("created_at", { ascending: false }),
    supabase.from("projects").select("id, name").eq("agency_id", member.agency_id).order("created_at", { ascending: false }),
  ]);
  const ids = (integrations ?? []).map((i) => i.id);
  const { data: routes } = ids.length
    ? await supabase.from("integration_routes").select("id, integration_id, project_id, match").in("integration_id", ids)
    : { data: [] };

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto w-full">
      <h1 className="font-title text-4xl mb-1">Settings</h1>
      <p className="text-dim text-sm mb-8">Connect the channels your clients already use. The crew reads what matches each project.</p>
      {connect === "ok" && <div className="panel p-4 mb-6 text-sm text-[var(--ok)]">Channel connected.</div>}
      {connect === "failed" && <div className="panel p-4 mb-6 text-sm text-[var(--danger)]">The connection did not finish. Try again.</div>}
      <SettingsClient
        connectors={CONNECTORS.map((c) => ({ key: c.key, label: c.label, matchHint: c.matchHint, comingSoon: "comingSoon" in c && c.comingSoon }))}
        integrations={integrations ?? []}
        routes={routes ?? []}
        projects={projects ?? []}
        isManager={member.role === "manager"}
      />
      {isSelfHosted() && (
        <div className="mt-6">
          <ProviderKeys isManager={member.role === "manager"} />
        </div>
      )}
    </div>
  );
}
