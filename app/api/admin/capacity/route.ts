import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { CFAI_FREE_NEURONS_DAILY } from "@/lib/guards";

export const runtime = "nodejs";

/**
 * Capacity and spend snapshot for monitoring and budget alerts.
 * Protected by DRAIN_SECRET (header x-drain-secret). Budgets via env DAILY_BUDGET_USD / MONTHLY_BUDGET_USD.
 */
export async function GET(req: Request) {
  const secret = process.env.DRAIN_SECRET;
  if (!secret || req.headers.get("x-drain-secret") !== secret) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const admin = getAdminSupabase();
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
  const level = (used: number, budget: number) => (!budget ? "unset" : used >= budget ? "exceeded" : used >= budget * 0.9 ? "90%" : used >= budget * 0.7 ? "70%" : "ok");
  return NextResponse.json({
    cfai_free_neurons: { used: Math.round(Number(neurons ?? 0)), allowance: CFAI_FREE_NEURONS_DAILY },
    today: { usd: dayUsd, by_provider: day, level: level(dayUsd, dailyBudget) },
    month: { usd: monthUsd, by_provider: month, level: level(monthUsd, monthlyBudget) },
  });
}
