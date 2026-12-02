/**
 * Composio REST wrapper (free Hobby tier: 100k tool calls/mo).
 * Docs: https://docs.composio.dev - REST API v3.1 at https://backend.composio.dev/api/v3.1
 * Response fields are read tolerantly because toolkit versions evolve; verify against live
 * responses when wiring a new provider.
 */

const BASE = process.env.COMPOSIO_BASE_URL ?? "https://backend.composio.dev/api/v3.1";

function headers() {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new Error("COMPOSIO_API_KEY not set");
  return { "x-api-key": key, "content-type": "application/json" };
}

export interface ConnectLink {
  id: string;        // connected account (or link session) id
  redirectUrl: string;
}

/** Start an OAuth connect flow for a provider; returns the URL to send the user to. */
export async function createConnectLink(opts: {
  authConfigId: string; // Composio auth config id for the toolkit (created in their dashboard)
  userId: string;       // our agency id scopes all of that agency's connections
  callbackUrl: string;
}): Promise<ConnectLink> {
  const res = await fetch(`${BASE}/connected_accounts/link`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      auth_config_id: opts.authConfigId,
      user_id: opts.userId,
      callback_url: opts.callbackUrl,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`composio link failed ${res.status}: ${JSON.stringify(data).slice(0, 300)}`);
  const redirectUrl = data.redirect_url ?? data.link_url ?? data.url ?? "";
  const id = String(data.id ?? data.connected_account_id ?? "");
  if (!redirectUrl) throw new Error("composio link: no redirect url in response");
  return { id, redirectUrl };
}

export interface ConnectedAccount {
  id: string;
  status: string;
  email?: string;
}

/** List connected accounts for one agency user id, optionally one toolkit. */
export async function listConnectedAccounts(userId: string, toolkit?: string): Promise<ConnectedAccount[]> {
  const q = new URLSearchParams({ user_id: userId });
  if (toolkit) q.set("toolkit", toolkit);
  const res = await fetch(`${BASE}/connected_accounts?${q}`, { headers: headers() });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`composio accounts failed ${res.status}`);
  const items = data.items ?? data.connected_accounts ?? [];
  return items.map((a: Record<string, unknown>) => ({
    id: String(a.id ?? ""),
    status: String(a.status ?? ""),
    email: (a.data as Record<string, string> | undefined)?.email ?? (a.state as Record<string, string> | undefined)?.email,
  }));
}

/** Execute a Composio tool (e.g. GMAIL_FETCH_EMAILS) on a connected account. */
export async function executeTool<T = unknown>(opts: {
  toolSlug: string;
  connectedAccountId: string;
  userId: string;
  args: Record<string, unknown>;
}): Promise<T> {
  const res = await fetch(`${BASE}/tools/execute/${encodeURIComponent(opts.toolSlug)}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      connected_account_id: opts.connectedAccountId,
      user_id: opts.userId,
      arguments: opts.args,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`composio tool ${opts.toolSlug} failed ${res.status}: ${JSON.stringify(data).slice(0, 300)}`);
  return (data.data ?? data) as T;
}
