import type { SupabaseClient } from "@supabase/supabase-js";
import { capacitySnapshot } from "@/lib/capacity";

const DAY = 24 * 3600 * 1000;
const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export interface Health { name: string; state: "ok" | "warn" | "down" | "off"; detail: string; ms?: number }

async function timed(name: string, fn: () => Promise<{ ok: boolean; detail: string }>): Promise<Health> {
  const t = Date.now();
  try {
    const r = await fn();
    return { name, state: r.ok ? "ok" : "down", detail: r.detail, ms: Date.now() - t };
  } catch (e) {
    return { name, state: "down", detail: e instanceof Error ? e.message.slice(0, 80) : "error", ms: Date.now() - t };
  }
}
const get = (url: string, headers: Record<string, string>) => fetch(url, { headers, signal: AbortSignal.timeout(4000), cache: "no-store" });

async function stripeData() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  const h = { authorization: `Bearer ${key}` };
  const since = Math.floor((Date.now() - 30 * DAY) / 1000);
  const [subs, charges, bal] = await Promise.all([
    get("https://api.stripe.com/v1/subscriptions?status=all&limit=100", h).then((r) => r.json()).catch(() => null),
    get(`https://api.stripe.com/v1/charges?limit=100&created[gte]=${since}`, h).then((r) => r.json()).catch(() => null),
    get("https://api.stripe.com/v1/balance", h).then((r) => r.json()).catch(() => null),
  ]);
  const subList: { status: string; items?: { data?: { price?: { unit_amount?: number; recurring?: { interval?: string } } }[] } }[] = subs?.data ?? [];
  const active = subList.filter((s) => s.status === "active" || s.status === "trialing");
  const mrrCents = active.reduce((a, s) => a + (s.items?.data ?? []).reduce((b, i) => b + (i.price?.recurring?.interval === "year" ? (i.price?.unit_amount ?? 0) / 12 : i.price?.unit_amount ?? 0), 0), 0);
  const ch: { paid: boolean; refunded: boolean; amount: number; amount_refunded: number; currency: string }[] = (charges?.data ?? []).filter((c: { paid: boolean }) => c.paid);
  const gross = ch.reduce((a, c) => a + c.amount, 0);
  const refunded = ch.reduce((a, c) => a + c.amount_refunded, 0);
  return {
    mode: key.startsWith("sk_live") ? "live" : "test",
    active: active.length,
    canceled: subList.filter((s) => s.status === "canceled").length,
    pastDue: subList.filter((s) => s.status === "past_due").length,
    mrr: mrrCents / 100,
    gross30: gross / 100,
    refunded30: refunded / 100,
    charges30: ch.length,
    currency: (ch[0]?.currency ?? "usd").toUpperCase(),
    ok: !!bal && !bal.error,
  };
}

export async function loadDashboard(admin: SupabaseClient) {
  const now = new Date();
  const d30 = new Date(now.getTime() - 30 * DAY).toISOString();
  const d14 = new Date(now.getTime() - 14 * DAY).toISOString();
  const d1 = new Date(now.getTime() - DAY).toISOString();
  const d7 = new Date(now.getTime() - 7 * DAY).toISOString();

  const [capacity, signups, agencies, waitlist, runs, alerts, integ, mkt, stripe, healthSupabase] = await Promise.all([
    capacitySnapshot(admin),
    admin.from("signup_log").select("created_at, source").gte("created_at", d14).limit(5000).then(async (r) => (r.error ? await admin.from("signup_log").select("created_at").gte("created_at", d14).limit(5000) : r)),
    admin.from("agencies").select("plan, created_at").limit(10000),
    admin.from("waitlist").select("id", { count: "exact", head: true }),
    admin.from("runs").select("model_id, status, tokens_in, tokens_out, cost_usd, credits_charged, created_at").gte("created_at", d30).limit(20000),
    admin.from("budget_alerts").select("scope, period, level, usd, budget_usd, emailed, created_at").order("created_at", { ascending: false }).limit(10),
    admin.from("integrations").select("provider, status").limit(5000),
    admin.from("marketing_messages").select("campaign, status, step, sent_at, bounced_at, replied_at, reply_sentiment, opted_out_at, recipient_domain").gte("created_at", d30).limit(20000),
    stripeData(),
    timed("Supabase", async () => {
      const { error } = await admin.from("agencies").select("id", { head: true, count: "exact" }).limit(1);
      return { ok: !error, detail: error ? error.message : "database reachable" };
    }),
  ]);

  // Signups per day (14d) + sources
  const perDay: Record<string, number> = {};
  for (let i = 13; i >= 0; i--) perDay[isoDay(new Date(now.getTime() - i * DAY))] = 0;
  const sources: Record<string, number> = {};
  for (const s of signups.data ?? []) {
    const k = isoDay(new Date(s.created_at));
    if (k in perDay) perDay[k]++;
    const src = (s as { source?: string }).source || "unknown";
    sources[src] = (sources[src] ?? 0) + 1;
  }
  const plans: Record<string, number> = {};
  for (const a of agencies.data ?? []) plans[a.plan] = (plans[a.plan] ?? 0) + 1;

  // Usage by provider
  type Agg = { runs: number; tokens: number; usd: number; credits: number; failed: number; day: number; dayFailed: number };
  const prov: Record<string, Agg> = {};
  const runsPerDay: Record<string, number> = {};
  for (let i = 13; i >= 0; i--) runsPerDay[isoDay(new Date(now.getTime() - i * DAY))] = 0;
  for (const r of runs.data ?? []) {
    const p = (r.model_id ?? "unknown").split(":")[0];
    const a = (prov[p] ??= { runs: 0, tokens: 0, usd: 0, credits: 0, failed: 0, day: 0, dayFailed: 0 });
    a.runs++; a.tokens += (r.tokens_in ?? 0) + (r.tokens_out ?? 0); a.usd += Number(r.cost_usd ?? 0); a.credits += Number(r.credits_charged ?? 0);
    const bad = r.status === "failed";
    if (bad) a.failed++;
    if (r.created_at >= d1) { a.day++; if (bad) a.dayFailed++; }
    const k = isoDay(new Date(r.created_at));
    if (k in runsPerDay) runsPerDay[k]++;
  }

  // Connectors (Composio) from stored integrations
  const connectors: Record<string, Record<string, number>> = {};
  for (const i of integ.data ?? []) {
    const c = (connectors[i.provider] ??= {});
    c[i.status] = (c[i.status] ?? 0) + 1;
  }

  // Marketing
  const m = mkt.data ?? [];
  const sent = (r: { sent_at: string | null }[]) => r.filter((x) => x.sent_at);
  const win = (since: string) => m.filter((x) => x.sent_at && x.sent_at >= since);
  const marketing = {
    sent30: sent(m).length, sent7: win(d7).length, sent1: win(d1).length,
    bounced: m.filter((x) => x.bounced_at).length,
    replied: m.filter((x) => x.replied_at).length,
    positive: m.filter((x) => x.reply_sentiment === "positive").length,
    optedOut: m.filter((x) => x.opted_out_at).length,
    campaigns: Object.entries(m.reduce<Record<string, { sent: number; replied: number; bounced: number; optedOut: number }>>((acc, x) => {
      const c = (acc[x.campaign] ??= { sent: 0, replied: 0, bounced: 0, optedOut: 0 });
      if (x.sent_at) c.sent++;
      if (x.replied_at) c.replied++;
      if (x.bounced_at) c.bounced++;
      if (x.opted_out_at) c.optedOut++;
      return acc;
    }, {})).sort((a, b) => b[1].sent - a[1].sent).slice(0, 8),
  };

  // Provider and connector health: live pings only where a free read endpoint exists.
  const health: Health[] = [healthSupabase];
  health.push(process.env.DEEPSEEK_API_KEY
    ? await timed("DeepSeek", async () => { const r = await get("https://api.deepseek.com/models", { authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}` }); return { ok: r.ok, detail: r.ok ? "API key accepted" : `HTTP ${r.status}` }; })
    : { name: "DeepSeek", state: "off", detail: "no key set" });
  health.push(process.env.COMPOSIO_API_KEY
    ? await timed("Composio", async () => { const r = await get(`${process.env.COMPOSIO_BASE_URL ?? "https://backend.composio.dev/api/v3.1"}/auth_configs?limit=1`, { "x-api-key": process.env.COMPOSIO_API_KEY! }); return { ok: r.ok, detail: r.ok ? "API key accepted" : `HTTP ${r.status}` }; })
    : { name: "Composio", state: "off", detail: "no key set" });
  health.push(stripe ? { name: `Stripe (${stripe.mode})`, state: stripe.ok ? "ok" : "down", detail: stripe.ok ? "API reachable" : "API error" } : { name: "Stripe", state: "off", detail: "no key set" });
  const cf = prov["cfai"];
  health.push({ name: "Workers AI", state: !cf ? "off" : cf.day && cf.dayFailed / cf.day > 0.25 ? "warn" : "ok", detail: cf ? `${cf.day} runs today, ${cf.dayFailed} failed` : "no runs yet" });
  for (const [k, env] of [["OpenRouter", "OPENROUTER_API_KEY"], ["NVIDIA", "NVIDIA_API_KEY"]] as const)
    health.push({ name: k, state: "off", detail: process.env[env] ? "key set, used only as fallback" : "not configured" });

  return {
    generatedAt: now.toISOString(), capacity,
    signups: { perDay, sources, total14: (signups.data ?? []).length, waitlist: waitlist.count ?? 0 },
    plans, totalAgencies: (agencies.data ?? []).length,
    usage: { prov, runsPerDay, total: Object.values(prov).reduce((a, p) => ({ runs: a.runs + p.runs, usd: a.usd + p.usd, tokens: a.tokens + p.tokens }), { runs: 0, usd: 0, tokens: 0 }) },
    alerts: alerts.data ?? [], connectors, marketing, stripe, health,
  };
}
export type Dashboard = Awaited<ReturnType<typeof loadDashboard>>;
