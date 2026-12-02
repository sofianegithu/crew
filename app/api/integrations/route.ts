import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { createConnectLink } from "@/lib/connectors/composio";
import { getConnector } from "@/lib/connectors";

export const runtime = "nodejs";

/** List the agency's integrations with their routes. */
export async function GET() {
  const { user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const admin = getAdminSupabase();
  const { data: integrations } = await admin
    .from("integrations")
    .select("id, provider, status, account_label, created_at")
    .eq("agency_id", member.agency_id)
    .order("created_at", { ascending: false });
  const ids = (integrations ?? []).map((i) => i.id);
  const { data: routes } = ids.length
    ? await admin.from("integration_routes").select("id, integration_id, project_id, match").in("integration_id", ids)
    : { data: [] };
  return NextResponse.json({ integrations: integrations ?? [], routes: routes ?? [] });
}

/** Start a connect flow: returns the provider redirect URL. */
export async function POST(req: Request) {
  const { user, member } = await getSessionContext();
  if (!user || !member) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (member.role !== "manager") return NextResponse.json({ error: "Managers connect channels" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const provider = String(body.provider ?? "");
  const connector = getConnector(provider);
  if (!connector || ("comingSoon" in connector && connector.comingSoon)) return NextResponse.json({ error: "Unknown or upcoming provider" }, { status: 400 });

  const authConfigId = process.env[connector.authConfigEnv];
  if (!authConfigId) return NextResponse.json({ error: `${connector.label} is not configured yet` }, { status: 503 });

  const origin = new URL(req.url).origin;
  try {
    const link = await createConnectLink({
      authConfigId,
      userId: member.agency_id,
      callbackUrl: `${origin}/api/integrations/callback?provider=${provider}`,
    });
    const admin = getAdminSupabase();
    await admin.from("integrations").insert({
      agency_id: member.agency_id,
      provider,
      status: "pending",
      external_account_id: link.id,
    });
    return NextResponse.json({ redirectUrl: link.redirectUrl });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "connect failed" }, { status: 502 });
  }
}
