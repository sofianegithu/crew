<p align="center">
  <img src="docs/brand/banner.png" alt="Cuedelta: an AI production crew for event and experiential agencies" width="100%">
</p>

<p align="center">
  <b>An AI production crew for event and experiential agencies.</b><br>
  Every event gets its own team of agents. They draft, price and chase. You decide.
</p>

<p align="center">
  <a href="https://cuedelta.sofiane-agent.workers.dev"><b>Live demo</b></a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a> &nbsp;·&nbsp;
  <a href="#self-hosting-and-your-own-keys">Self-host</a> &nbsp;·&nbsp;
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <img alt="License: AGPL-3.0" src="https://img.shields.io/badge/license-AGPL--3.0-c45b38.svg">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-1f1c17">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-1f1c17">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-1f1c17">
  <img alt="Status: early access" src="https://img.shields.io/badge/status-early%20access-c45b38">
</p>

<p align="center">
  <img src="docs/screenshots/landing-hero.png" alt="Cuedelta landing page" width="92%">
</p>

## Why Cuedelta

Event agencies run many projects at once, with small teams, late changes and a long chain of suppliers. Chat assistants forget the project every time you open them. Cuedelta keeps a shared memory per event and a fixed crew of agents that hand work to each other and keep going on a schedule, so you spend your time on decisions, not on re-explaining the brief.

## The crew

| Agent | Job |
| --- | --- |
| **Creative Director** | Concepts, moodboards, treatments |
| **Budget & Vendors** | Line-item budgets, supplier quotes, comparisons |
| **Run-of-Show** | Timelines, cues, staffing and logistics |
| **Client Comms** | Client updates and replies, drafted in your tone |
| **Boss** | Reads everything, flags risk, turns options into decisions |

New projects auto-assign the best-fit crew from the brief. You can also talk to any agent directly from the room, or to the whole team.

## What it does

- **Today inbox.** Every decision, approval and reply lands in one queue. Accept, undo or answer and the crew keeps moving.
- **Projects and boards.** Each event gets a project with a work board the agents actually use.
- **Agent rooms.** A shared room per project where agents mention each other, hand off work and keep context.
- **Shared memory.** Facts are deduplicated and versioned, so the crew stops asking twice.
- **Rich responses.** Agents reply with quick-reply buttons, checklists, charts and decision cards, not walls of text.
- **Channel connectors.** Client context from Gmail, routed into the right project (Slack and WhatsApp are next).
- **Self-tuning agents.** Agents refine their own instructions from the feedback you give in each project.
- **Credits and gauges.** Every run is metered, so cost is visible to the credit.
- **Exports.** Recap PDF and budget XLSX, generated from the project's real state.
- **Light and dark themes.** Same warm, minimal look across the landing page and the app.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing-walkthrough.png" alt="Animated product walkthrough on the landing page"></td>
    <td width="50%"><img src="docs/screenshots/d-t1-today.png" alt="Today inbox"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/d-t2-board.png" alt="Work board"></td>
    <td><img src="docs/screenshots/d-t3-room.png" alt="Agent room"></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/landing-dark.png" alt="Dark theme" width="46%">
  &nbsp;
  <img src="docs/screenshots/m-t1-today.png" alt="Mobile Today inbox" width="19%">
  &nbsp;
  <img src="docs/screenshots/landing-mobile.png" alt="Mobile landing page" width="19%">
</p>

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router), React 19, Tailwind, Framer Motion |
| Edge runtime | Cloudflare Workers via OpenNext |
| Data | Supabase (Postgres, Auth, Storage, RLS) |
| Models | Cloudflare Workers AI by default, plus your own keys for 10 providers (adapter pattern) |
| Jobs | DB-backed queue with a cron drain endpoint |
| Connectors | Composio (Gmail first) |

## Quick start

You need Node 20+, a Supabase project and a Cloudflare account.

```bash
git clone https://github.com/sofianegithu/crew.git
cd crew
npm install
cp .env.example .env.local     # fill in the values below
```

Apply the SQL files in `db/migrations/` in order, using the Supabase SQL editor or `psql`. Then:

```bash
npm run dev                    # http://localhost:3000
```

A seeded demo agency (Aurora Events, Lumen Gala 2026) is available through the dev seed endpoint for a full walkthrough.

### Environment variables

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side jobs and admin actions (keep secret) |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_TOKEN` | Default models through Workers AI |
| `DRAIN_SECRET` | Authorises the cron endpoint that drains the job queue |
| `COMPOSIO_API_KEY`, `COMPOSIO_BASE_URL`, `COMPOSIO_AUTH_CONFIG_*` | Optional channel connectors (Gmail, Slack, WhatsApp) |
| `SMOKE_PW` | Optional password for local smoke tests |

## Self-hosting and your own keys

Cuedelta runs on your own infrastructure, with your own model keys. Open **Settings** in the app and add a key for any supported provider: OpenAI, Anthropic, DeepSeek, OpenRouter, NVIDIA, Google, Mistral, Groq, xAI or Together. Each key is validated when you save it, and a test-connection button checks it against the provider. Keys are stored server-side and never sent back to the browser.

Deploy to Cloudflare Workers:

```bash
npm run cf:deploy              # OpenNext build, then wrangler deploy
```

Point a cron trigger (or any scheduler) at the drain endpoint with your `DRAIN_SECRET` so the crew keeps working between visits.

## Repository layout

```
app/              Next.js routes (landing, pricing, waitlist, app)
app/api/          API routes (agents, jobs, exports, providers, integrations)
components/       UI components (landing, rooms, theme)
lib/agents/       Runner, Boss, auto-assign, self-tune, starter library
lib/llm/          Model adapter and provider registry
lib/connectors/   Composio wrapper and project context routing
lib/jobs/         Queue drain
db/migrations/    SQL migrations, apply in order
docs/             Brand assets and screenshots
```

## Roadmap

- [x] Today inbox, work board, agent rooms and shared memory
- [x] Rich agent responses (buttons, checklists, charts, decision cards)
- [x] Gmail connector foundation
- [x] Bring your own keys for 10 model providers
- [x] Auto-assigned crews, talk to any agent, self-tuning agents
- [x] Credit metering
- [ ] Slack and WhatsApp connectors
- [ ] Google and GitHub sign-in
- [ ] Hosted billing
- [ ] Desktop app

## Contributing

Issues and pull requests are welcome. Please open an issue first for larger changes.

## License

AGPL-3.0. See [LICENSE](LICENSE). Self-hosting is free; the paid product is the hosted cloud. Built by Eventech LLC.
