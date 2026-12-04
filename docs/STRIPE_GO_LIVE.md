# Stripe go-live checklist

Test mode is verified end to end (checkout, webhook, plan + credits, portal). Going live changes keys and data only, not code.

1. Activate the Stripe account (business details, bank payout, identity). Set public business name to "Cuedelta" (Settings > Business > Public details) and the statement descriptor.
2. Tax: decide Managed Payments (Stripe as merchant of record, on by default, products carry tax code txcd_10103001) or Stripe Tax / no tax. Confirm in Settings > Tax.
3. Branding: Settings > Branding (logo, accent color) so Checkout and the Customer Portal match.
4. Customer Portal: Settings > Billing > Customer portal, enable cancel, plan switch, payment method update, invoice history.
5. Live key: new vault request for the sk_live (never in chat or repo).
6. Products: `STRIPE_SECRET_KEY=sk_live... node scripts/stripe-setup.mjs https://<live-host>/api/stripe/webhook` creates Studio and Agency prices and the live webhook, and prints the signing secret.
7. Worker secrets on the live Worker: `wrangler secret put STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
8. Migration 0013 is already applied on Supabase.
9. Merge and deploy this branch (needs explicit approval), then run one real purchase with a refundable card and refund it.
10. Rollback: remove the two secrets (billing returns 503, app keeps working) or cancel the subscription in the portal.
