/** Capacity guards: per-plan daily caps, burst limit, signup abuse checks. Server-only. */

export interface PlanLimits {
  dailyCredits: number;
  runsPerMinute: number;
}

/** Daily credit caps per plan (UTC day). 'pilot' is the free Starter plan. */
export const PLAN_LIMITS: Record<string, PlanLimits> = {
  pilot: { dailyCredits: 100, runsPerMinute: 4 },
  studio: { dailyCredits: 1500, runsPerMinute: 12 },
  agency: { dailyCredits: 5000, runsPerMinute: 30 },
};

export function limitsFor(plan: string | null | undefined): PlanLimits {
  return PLAN_LIMITS[plan ?? "pilot"] ?? PLAN_LIMITS.pilot;
}

/** Hard per-workspace daily spend caps in USD of real provider cost (UTC day). A run is refused once the day's cost reaches the cap. */
export const PLAN_DAILY_USD_CAP: Record<string, number> = {
  pilot: 0.10,
  studio: 2.00,
  agency: 6.00,
};

export function dailyUsdCapFor(plan: string | null | undefined): number {
  return PLAN_DAILY_USD_CAP[plan ?? "pilot"] ?? PLAN_DAILY_USD_CAP.pilot;
}

/** Active projects per plan. Agency is effectively unlimited. */
export const PLAN_PROJECT_LIMITS: Record<string, number> = { pilot: 1, studio: 5, agency: 999 };
export function projectLimitFor(plan: string | null | undefined): number {
  return PLAN_PROJECT_LIMITS[plan ?? "pilot"] ?? PLAN_PROJECT_LIMITS.pilot;
}

/** Seats (members) per plan, matching the pricing page. */
export const PLAN_SEATS: Record<string, number> = { pilot: 1, studio: 3, agency: 10 };
export function seatsFor(plan: string | null | undefined): number {
  return PLAN_SEATS[plan ?? "pilot"] ?? PLAN_SEATS.pilot;
}

/** Consumer mailbox providers: the one-free-workspace-per-domain rule does not apply to these (the per-device rule still does). */
const CONSUMER_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "yahoo.com", "icloud.com", "me.com", "proton.me", "protonmail.com", "aol.com", "gmx.com", "mail.com",
]);
export const isConsumerDomain = (domain: string) => CONSUMER_DOMAINS.has(domain);

/** Share of the daily free Workers AI allocation (10,000 neurons) we let free accounts use before they overflow to the paid-cheap model. */
export const CFAI_FREE_NEURONS_DAILY = 10_000;
export const CFAI_FREE_HEADROOM = 0.8;

const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "temp-mail.org", "yopmail.com",
  "trashmail.com", "sharklasers.com", "getnada.com", "dispostable.com", "throwawaymail.com", "maildrop.cc",
]);

export function isDisposableEmail(email: string | null | undefined): boolean {
  const d = (email ?? "").split("@")[1]?.toLowerCase();
  return !!d && DISPOSABLE.has(d);
}

export const MAX_NEW_AGENCIES_PER_IP_PER_DAY = 3;

export async function hashIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(`cuedelta:${ip}`);
  const h = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
