import { getSessionContext } from "@/lib/supabase/server";
import { TeamInviteForm, RoleSelect, ProjectAssignForm } from "./team-client";

export default async function TeamPage() {
  const { supabase, member } = await getSessionContext();
  if (!member) return null;
  const isManager = member.role === "manager";

  const { data: members } = await supabase
    .from("members")
    .select("id, display_name, email, role, created_at")
    .eq("agency_id", member.agency_id)
    .order("created_at", { ascending: true });

  const { data: projects } = await supabase
    .from("projects")
    .select("id, name")
    .eq("agency_id", member.agency_id)
    .order("created_at", { ascending: false });

  const { data: invites } = isManager
    ? await supabase.from("agency_invites").select("id, email, role, token, accepted_at, created_at")
        .eq("agency_id", member.agency_id).order("created_at", { ascending: false }).limit(20)
    : { data: [] };

  const { data: pms } = await supabase
    .from("project_members")
    .select("project_id, member_id, department");

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto w-full">
      <h1 className="font-title text-4xl mb-1">Team</h1>
      <p className="text-dim text-sm mb-8">Managers build and control. Employees work inside their projects.</p>

      <h2 className="text-sm font-medium mb-3">Members</h2>
      <ul className="panel divide-y divide-[var(--border)] mb-10">
        {(members ?? []).map((m) => (
          <li key={m.id} className="px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm truncate">{m.display_name || m.email}</p>
              <p className="text-xs text-faint truncate">{m.email}</p>
              {isManager && (
                <ProjectAssignForm memberId={m.id} projects={projects ?? []}
                  current={(pms ?? []).filter((pm) => pm.member_id === m.id)} />
              )}
            </div>
            {isManager && m.id !== member.id ? (
              <RoleSelect memberId={m.id} role={m.role} />
            ) : (
              <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full hairline text-faint shrink-0">
                {m.role}
              </span>
            )}
          </li>
        ))}
      </ul>

      {isManager && (
        <>
          <h2 className="text-sm font-medium mb-3">Invite someone</h2>
          <div className="panel p-5 mb-8">
            <TeamInviteForm />
          </div>
          {(invites ?? []).filter((i) => !i.accepted_at).length > 0 && (
            <>
              <h2 className="text-sm font-medium mb-3">Open invites</h2>
              <ul className="panel divide-y divide-[var(--border)]">
                {(invites ?? []).filter((i) => !i.accepted_at).map((i) => (
                  <li key={i.id} className="px-4 py-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate">{i.email}</span>
                      <span className="text-[10px] uppercase tracking-wide text-faint shrink-0">{i.role}</span>
                    </div>
                    <p className="text-xs text-faint mt-1 break-all font-num select-all">
                      {`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/signup?invite=${i.token}`}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
