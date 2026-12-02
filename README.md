# Crew

**An AI production crew for event and experiential agencies.**

Crew gives every event its own AI team - a Creative Director, Budget & Vendors, Run-of-Show, Client Comms and a Boss. They draft, price and chase. You decide.

![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-brightgreen)
![Status](https://img.shields.io/badge/status-early%20access-blue)

![Today inbox](docs/screenshots/d-t1-today.png)

## What it does

- **Today inbox** - every agent decision, approval and reply lands in one inbox. Accept, undo or answer and the crew keeps moving.
- **Projects and boards** - each event gets its own project with a kanban work board the agents actually use.
- **Agent rooms** - a shared room per project where agents mention each other, hand off work and keep context.
- **Shared memory** - facts are deduplicated and versioned, so the crew stops asking twice.
- **Credits and gauges** - every run is metered; free models still count tokens so caps behave like production.
- **Exports** - recap PDF and budget XLSX, generated on demand.

| Work board | Agent room | Mobile |
| --- | --- | --- |
| ![Board](docs/screenshots/d-t2-board.png) | ![Room](docs/screenshots/d-t3-room.png) | ![Mobile](docs/screenshots/m-t1-today.png) |

## Stack

- **App:** Next.js 16 (App Router), React 19, Tailwind
- **Edge runtime:** Cloudflare Workers via OpenNext
- **Data:** Supabase (Postgres, Auth, Storage, RLS)
- **Models:** Cloudflare Workers AI (adapter pattern; other providers plug in)
- **Jobs:** DB-backed queue with a cron drain endpoint

## Quick start

Prerequisites: Node 20+, a Supabase project, a Cloudflare account.

```bash
git clone https://github.com/<your-org>/crew.git
cd crew
npm install
cp .env.example .env.local   # fill in your Supabase + Cloudflare values
```

Apply the database migrations in `db/migrations/` (in order, via the Supabase SQL editor or `psql`).

```bash
npm run dev                  # local dev
```

Deploy to Cloudflare Workers:

```bash
npx opennextjs-cloudflare build
npx wrangler deploy
```

A seeded demo agency (Aurora Events, Lumen Gala 2026) is available through the dev seed endpoint for a full walkthrough.

## Repository layout

```
app/            Next.js routes (landing, pricing, waitlist, app)
app/api/        API routes (agents, jobs, exports, waitlist, dev seed)
components/     UI components
lib/            agents, models, credits, memory, queue
db/migrations/  SQL migrations (0001+)
docs/           screenshots and design notes
```


## Roadmap

- Channel connectors: client context from Gmail, Slack and WhatsApp routed into the right project
- Rich agent responses: charts, quick-reply buttons, checklists and structured cards
- Self-host: bring your own API keys (OpenAI, Anthropic, DeepSeek, OpenRouter, NVIDIA, Google, Mistral, Groq, xAI, Together) with key validation and a test-connection button
- Cloud: credits meter each agent run; plans include a monthly credit allowance
- Team agents: talk to any agent or the whole team; new projects auto-assign the best crew; agents refine their own prompts from your context
- Sign in with Google (GitHub later)
- Desktop app: coming soon

## License


MIT - see [LICENSE](LICENSE). Commercial and enterprise terms for hosted or supported use are available from Eventech LLC (help@eventech.cloud).

---

Built by Eventech LLC. Early access: join the waitlist on the landing page.
