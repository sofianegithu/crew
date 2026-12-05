import type { SupabaseClient } from "@supabase/supabase-js";
import type { RegistryModel } from "./adapter";
import { CFAI_FREE_HEADROOM, CFAI_FREE_NEURONS_DAILY } from "@/lib/guards";

const SELECT = "id, provider, model_id, tier, input_usd_per_mtok, output_usd_per_mtok, credit_markup";
const CFAI_70B = "cfai:@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const DEEPSEEK = "deepseek:deepseek-flash";
const NVIDIA = "nvidia:nemotron-3-ultra-550b-a55b";

/**
 * Ordered list of models to try for an agency, by plan.
 * Free: Workers AI free allocation first (costs nothing), then DeepSeek once the day's allocation is nearly used.
 * Paid: DeepSeek first (cheapest good option), Workers AI 70B as fallback.
 * Providers without a configured key are skipped. Never returns retired models (registry active=false).
 */
export async function modelsForPlan(admin: SupabaseClient, plan: string | null | undefined, preferred: RegistryModel): Promise<RegistryModel[]> {
  const { data } = await admin.from("model_registry").select(SELECT).eq("active", true).in("id", [CFAI_70B, DEEPSEEK, NVIDIA]);
  const byId = new Map((data ?? []).map((m) => [m.id as string, m as RegistryModel]));
  const cf = byId.get(CFAI_70B);
  const ds = process.env.DEEPSEEK_API_KEY ? byId.get(DEEPSEEK) : undefined;

  let order: (RegistryModel | undefined)[];
  if (!plan || plan === "pilot") {
    const { data: n } = await admin.rpc("cfai_neurons_today");
    const freeLeft = Number(n ?? 0) < CFAI_FREE_NEURONS_DAILY * CFAI_FREE_HEADROOM;
    order = freeLeft ? [cf, ds] : [ds, cf];
  } else {
    order = [ds, cf];
  }
  // Free plan only, off by default: NVIDIA trial endpoint is slow (about 7/10 valid replies) and not for production terms.
  if ((!plan || plan === "pilot") && process.env.ENABLE_NVIDIA_FALLBACK === "1" && process.env.NVIDIA_API_KEY) order.push(byId.get(NVIDIA));
  const list = order.filter((m): m is RegistryModel => !!m);
  // Custom agents pinned to another active model keep it as the last resort, but only when the adapter can actually call that provider.
  const keyReady: Record<string, boolean> = {
    cfai: true,
    deepseek: !!process.env.DEEPSEEK_API_KEY,
    openrouter: !!process.env.OPENROUTER_API_KEY,
    nvidia: !!process.env.NVIDIA_API_KEY,
  };
  if (!list.find((m) => m.id === preferred.id) && preferred.provider !== "cfai" && keyReady[preferred.provider]) list.push(preferred);
  return list.length ? list : [preferred];
}

/** True when the free allocation is nearly gone and no overflow provider is configured. */
export async function freeCapacityFull(admin: SupabaseClient): Promise<boolean> {
  if (process.env.DEEPSEEK_API_KEY) return false;
  const { data: n } = await admin.rpc("cfai_neurons_today");
  return Number(n ?? 0) >= CFAI_FREE_NEURONS_DAILY * 0.95;
}
