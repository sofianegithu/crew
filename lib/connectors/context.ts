import type { SupabaseClient } from "@supabase/supabase-js";
import { executeTool } from "./composio";

const MAX_MESSAGES_PER_ROUTE = 5;
const MAX_SNIPPET = 400;

interface GmailMessage {
  messageId?: string;
  messageTimestamp?: string;
  subject?: string;
  sender?: string;
  messageText?: string;
  preview?: { body?: string };
}

/**
 * Pull recent client-channel messages for a project's routing rules.
 * Returns a short text block for the agent context, or "" when nothing applies.
 * Never throws into the agent run: connector failures degrade to no channel context.
 */
export async function fetchChannelContext(admin: SupabaseClient, projectId: string): Promise<string> {
  try {
    const { data: routes } = await admin
      .from("integration_routes")
      .select("match, integrations!inner(id, agency_id, provider, status, external_account_id)")
      .eq("project_id", projectId);
    const usable = (routes ?? []).filter((r) => {
      const i = r.integrations as unknown as { provider: string; status: string; external_account_id: string };
      return i.provider === "gmail" && i.status === "active" && i.external_account_id;
    });
    if (usable.length === 0) return "";

    const blocks: string[] = [];
    for (const r of usable.slice(0, 5)) {
      const i = r.integrations as unknown as { agency_id: string; external_account_id: string };
      try {
        const result = await executeTool<{ messages?: GmailMessage[] }>({
          toolSlug: "GMAIL_FETCH_EMAILS",
          connectedAccountId: i.external_account_id,
          userId: i.agency_id,
          args: { query: String(r.match), max_results: MAX_MESSAGES_PER_ROUTE },
        });
        const msgs = (result?.messages ?? []).slice(0, MAX_MESSAGES_PER_ROUTE);
        if (msgs.length === 0) continue;
        const lines = msgs.map((m) => {
          const body = (m.messageText ?? m.preview?.body ?? "").replace(/\s+/g, " ").slice(0, MAX_SNIPPET);
          return `  - from ${m.sender ?? "?"} | ${m.subject ?? "(no subject)"} | ${body}`;
        });
        blocks.push(`Gmail matching "${r.match}":\n${lines.join("\n")}`);
      } catch {
        // one bad route never blocks the others
      }
    }
    return blocks.join("\n\n");
  } catch {
    return "";
  }
}
