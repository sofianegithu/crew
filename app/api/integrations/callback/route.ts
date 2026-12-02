import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { listConnectedAccounts } from "@/lib/connectors/composio";

export const runtime = "nodejs";

/** Composio redirects here after the OAuth flow. Marks the newest pending integration active. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const provider = url.searchParams.get("provider") ?? "";
  const origin = url.origin;
  const admin = getAdminSupabase();

  // newest pending row for this provider
  const { data: pending } = await admin
    .from("integrations")
    .select("id, agency_id")
    .eq("provider", provider)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!pending) return NextResponse.redirect(`${origin}/app?connect=missing`);

  try {
    const accounts = await listConnectedAccounts(pending.agency_id, provider);
    const active = accounts.find((a) => a.status === "ACTIVE" || a.status === "active");
    await admin
      .from("integrations")
      .update({
        status: active ? "active" : "error",
        account_label: active?.email ?? "",
        external_account_id: active?.id ?? "",
        updated_at: new Date().toISOString(),
      })
      .eq("id", pending.id);
    return NextResponse.redirect(`${origin}/app/settings?connect=${active ? "ok" : "failed"}`);
  } catch {
    await admin.from("integrations").update({ status: "error", updated_at: new Date().toISOString() }).eq("id", pending.id);
    return NextResponse.redirect(`${origin}/app/settings?connect=failed`);
  }
}
