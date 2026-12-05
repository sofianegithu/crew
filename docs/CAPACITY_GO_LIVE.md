# Capacity guards: enable order

Code in this branch is inert until the pieces below are set, so it can merge first.

1. Apply migrations 0014 and 0015 (Supabase SQL editor). 0015 schedules `crew-budget-check` every 15 minutes (needs `app_config` drain_url and drain_secret, already set for the drain cron).
2. Worker secrets: `DEEPSEEK_API_KEY` (enables DeepSeek routing). Optional: `DAILY_BUDGET_USD`, `MONTHLY_BUDGET_USD` (vars), `RESEND_API_KEY`, `ALERT_EMAIL_FROM`, `ALERT_EMAIL_TO` (emails; without them alerts are only recorded in `budget_alerts`).
3. Turnstile: create a widget in the Cloudflare dashboard (Turnstile) for the app hostnames. Build with `NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site key>` and deploy FIRST. Only then, in Supabase Auth > Attack Protection, enable CAPTCHA (Cloudflare Turnstile) with the secret key. Enabling it before the deploy would block all signups.
4. LATER (needs an official domain for a sender; skipped for launch, abuse guard = Turnstile + disposable-email block + per-IP signup cap): email verification. Supabase Auth > Sign In / Providers > Email > Confirm email. Needs custom SMTP first (Auth > SMTP Settings), because the default Supabase mailer is limited to a few emails per hour. Enable after SMTP works and a test signup receives the email.
5. Verify: `GET /api/admin/capacity` (x-drain-secret) shows neurons, spend and levels.

6. Optional: Free-plan last-resort fallback to NVIDIA nemotron-3-ultra (trial endpoint, not production terms, never for client briefs). Set `NVIDIA_API_KEY` and `ENABLE_NVIDIA_FALLBACK=1`. Off by default.
