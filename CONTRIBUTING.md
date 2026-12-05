# Contributing to Cuedelta

Thanks for helping. Small, focused pull requests are easiest to review.

## Run it locally

1. `git clone https://github.com/sofianegithu/cuedelta.git && cd cuedelta && npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase project and model keys (see the self-hosting section of the README).
3. Apply the SQL files in `db/migrations` in order.
4. `npm run dev`, then open http://localhost:3000.

## Before you open a PR

- `npx tsc --noEmit` and `npm run lint` pass.
- UI changes: attach a desktop and a phone screenshot, in light and dark.
- Database changes: add a new numbered migration. Never edit one that has shipped. Keep it additive.
- Keep user-facing copy free of vendor and model names.
- No secrets in commits. Keys belong in environment variables.

## Branches

Branch from `main`, name it `feat/...`, `fix/...` or `docs/...`, and open a PR against `main`. A maintainer merges after review.

## Reporting a problem

Open an issue with what you did, what you expected and what happened. For security problems, email help@eventech.cloud instead of opening a public issue.
