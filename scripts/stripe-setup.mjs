// Creates (idempotently) the Cuedelta products and monthly prices in Stripe, keyed by lookup_key.
// TEST MODE ONLY: refuses a live key. Usage: STRIPE_SECRET_KEY=sk_test_... node scripts/stripe-setup.mjs [webhook-url]
const key = process.env.STRIPE_SECRET_KEY;
if (!key || !key.startsWith("sk_test_")) { console.error("Set STRIPE_SECRET_KEY to a TEST key (sk_test_...). Live keys are refused."); process.exit(1); }
const api = async (method, path, params = {}) => {
  const body = new URLSearchParams(params);
  const res = await fetch(`https://api.stripe.com/v1${path}${method === "GET" ? `?${body}` : ""}`, { method, headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" }, body: method === "POST" ? body : undefined });
  const j = await res.json(); if (!res.ok) throw new Error(j.error?.message ?? res.status); return j;
};
const plans = [["Studio", 4900, "cuedelta_studio_monthly"], ["Agency", 14900, "cuedelta_agency_monthly"]];
for (const [name, cents, lookup] of plans) {
  const found = await api("GET", "/prices", { "lookup_keys[]": lookup, active: "true" });
  if (found.data.length) { console.log(`${name}: exists ${found.data[0].id}`); continue; }
  const product = await api("POST", "/products", { name: `Cuedelta ${name}`, tax_code: "txcd_10103001" });
  const price = await api("POST", "/prices", { product: product.id, unit_amount: String(cents), currency: "usd", "recurring[interval]": "month", lookup_key: lookup });
  console.log(`${name}: created ${price.id}`);
}
const url = process.argv[2];
if (url) {
  const ep = await api("POST", "/webhook_endpoints", { url, "enabled_events[0]": "checkout.session.completed", "enabled_events[1]": "customer.subscription.created", "enabled_events[2]": "customer.subscription.updated", "enabled_events[3]": "customer.subscription.deleted", "enabled_events[4]": "invoice.paid", "enabled_events[5]": "invoice.payment_failed" });
  console.log("webhook endpoint:", ep.id); console.log("WEBHOOK_SECRET_BEGIN"); console.log(ep.secret);
}
