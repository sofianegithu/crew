/** Paid plans. Prices match the public pricing page. Stripe prices are found by lookup_key. */
export type PlanId = "studio" | "agency";

export const PLANS: Record<PlanId, { name: string; usd: number; credits: number; lookupKey: string }> = {
  studio: { name: "Studio", usd: 49, credits: 5000, lookupKey: "cuedelta_studio_monthly" },
  agency: { name: "Agency", usd: 149, credits: 20000, lookupKey: "cuedelta_agency_monthly" },
};

export function planFromLookupKey(key: string | null | undefined): PlanId | null {
  for (const [id, p] of Object.entries(PLANS)) if (p.lookupKey === key) return id as PlanId;
  return null;
}
