import type { SupabaseClient } from "@supabase/supabase-js";
import { CFAI_FREE_NEURONS_DAILY } from "@/lib/guards";

export type Level = "unset" | "ok" | "70%" | "90%" | "exceeded";
const level = (used: number, budget: number): Level => (!budget ? "unset" : used >= budget ? "exceeded" : used >= budget * 0.9 ? "90%" : used >= budget * 0.7 ? "70%" : "ok");

/** Capacity and spend snapshot. Shared by /api/admin/capacity and the owner dashboard. */
export async function capacitySnapshot(admin: SupabaseClient) {
  const now = new Date();
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [{ data: neurons }, { data: day }, { data: month }] = await Promise.all([
    admin.rpc("cfai_neurons_today"),
    admin.rpc("spend_since", { p_since: dayStart.toISOString() }),
    admin.rpc("spend_since", { p_since: monthStart.toISOString() }),
  ]);
  const sum = (rows: { usd: number }[] | null) => (rows ?? []).reduce((a, r) => a + Number(r.usd), 0);
  const dailyBudget = Number(process.env.DAILY_BUDGET_USD ?? 0);
  const monthlyBudget = Number(process.env.MONTHLY_BUDGET_USD ?? 0);
  const dayUsd = sum(day), monthUsd = sum(month);
  return {
    cfai_free_neurons: { used: Math.round(Number(neurons ?? 0)), allowance: CFAI_FREE_NEURONS_DAILY },
    today: { usd: dayUsd, budget: dailyBudget, by_provider: day, level: level(dayUsd, dailyBudget) },
    month: { usd: monthUsd, budget: monthlyBudget, by_provider: month, level: level(monthUsd, monthlyBudget) },
  };
}
