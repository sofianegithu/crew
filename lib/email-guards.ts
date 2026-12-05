/** Signup email checks: disposable domains, MX existence, alias canonicalization. Server-only, all free (DNS-over-HTTPS costs nothing). */

import { DISPOSABLE_DOMAINS } from "./disposable-domains";
import { isConsumerDomain } from "./guards";

export type EmailCheck =
  | { ok: true; email: string; domain: string; canonical: string }
  | { ok: false; code: "invalid" | "disposable" | "no_mail"; message: string };

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})$/;

/** Lowercase and strip alias tricks: gmail dots + plus-tags are one mailbox, most providers treat plus-tags as one mailbox too. Used for abuse dedupe, never to send mail. */
export function canonicalEmail(email: string): string {
  const [localRaw = "", domain = ""] = email.trim().toLowerCase().split("@");
  let local = localRaw;
  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.split("+")[0].replace(/\./g, "");
  } else {
    local = local.split("+")[0];
  }
  return `${local}@${domain === "googlemail.com" ? "gmail.com" : domain}`;
}

/** Gaps found in the community list during testing, kept by hand. */
const CUSTOM_DISPOSABLE = new Set(["tempmail.com"]);

export function isDisposableDomain(domain: string): boolean {
  const d = domain.toLowerCase();
  if (DISPOSABLE_DOMAINS.has(d) || CUSTOM_DISPOSABLE.has(d)) return true;
  // subdomains of a listed disposable domain count too
  const parts = d.split(".");
  for (let i = 1; i < parts.length - 1; i++) {
    if (DISPOSABLE_DOMAINS.has(parts.slice(i).join("."))) return true;
  }
  return false;
}

/** Per-isolate cache of "domain can receive mail" verdicts (DNS lookups repeat a lot during signup bursts). */
const mxCache = new Map<string, boolean>();

async function doh(name: string, type: string): Promise<unknown[]> {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`;
  const res = await fetch(url, { headers: { accept: "application/dns-json" } } as RequestInit);
  if (!res.ok) throw new Error(`DoH ${type} ${name}: HTTP ${res.status}`);
  const j = (await res.json()) as { Answer?: unknown[] };
  return j.Answer ?? [];
}

/** True when the domain has MX records (or an A record to fall back to). False only on a definitive "this domain cannot receive email". */
export async function domainReceivesMail(domain: string): Promise<boolean> {
  const d = domain.toLowerCase();
  const hit = mxCache.get(d);
  if (hit !== undefined) return hit;
  try {
    const mx = await doh(d, "MX");
    let ok = mx.length > 0;
    if (!ok) {
      const a = await doh(d, "A");
      ok = a.length > 0;
    }
    mxCache.set(d, ok);
    return ok;
  } catch {
    return true; // DNS hiccup: do not punish a real signup for a resolver error
  }
}

export async function checkSignupEmail(emailRaw: string): Promise<EmailCheck> {
  const email = (emailRaw ?? "").trim().toLowerCase();
  const m = EMAIL_RE.exec(email);
  if (!m) {
    return { ok: false, code: "invalid", message: "That email address does not look right. Check it and try again." };
  }
  const domain = m[1].toLowerCase();
  if (isDisposableDomain(domain)) {
    return { ok: false, code: "disposable", message: "Temporary email addresses cannot be used. Please sign up with a work or personal email you keep." };
  }
  if (!isConsumerDomain(domain) && !(await domainReceivesMail(domain))) {
    return { ok: false, code: "no_mail", message: "This email domain cannot receive mail. Check the address for typos." };
  }
  return { ok: true, email, domain, canonical: canonicalEmail(email) };
}
