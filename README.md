# Massimino

[![CI](https://github.com/Beresol-BV/massimino/actions/workflows/ci.yml/badge.svg)](https://github.com/Beresol-BV/massimino/actions/workflows/ci.yml)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-2b5069.svg)](LICENSE)

Open-source fitness and wellness platform, backend and frontend. It powers [massimino.fitness](https://massimino.fitness), a community for athletes and personal trainers built around safe, respectful training.

You are welcome to run it, build on it and improve it. Contributions go through branches and pull requests: see [CONTRIBUTING.md](CONTRIBUTING.md).

## What's in it

- **Workout logging:** sessions, sets, personal records and history
- **Training programmes:** a catalogue of templates, with subscriptions and progress tracking
- **Exercise library:** searchable exercises with images and media
- **Massichat:** an AI fitness coach, with your choice of OpenAI or Mistral
- **Trainers and teams:** anyone can become a trainer; public profiles, coaching requests, plans and packages, invitations and challenges
- **Meetings and messages:** between coaches, athletes and teams
- **Assessments and nutrition:** posture, cardio and readiness forms, plus nutrition tools
- **Safety tools:** report and block, with a moderation page for administrators
- **Account controls:** data export and account deletion
- **Admin area:** users, moderation, partnerships and analytics

## Tech stack

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Prisma with PostgreSQL, and NextAuth.

## Getting started

You need Node.js 18.17 or newer (below 25) and either [Docker](https://www.docker.com/) or your own PostgreSQL.

```bash
git clone https://github.com/Beresol-BV/massimino.git
cd massimino
npm ci
npm run setup   # settings, database, tables and sample data
npm run dev     # http://localhost:3000
```

`npm run setup` writes a `.env` for you and starts PostgreSQL in Docker. To use your own local PostgreSQL, run `DATABASE_URL="postgresql://user:password@localhost:5432/massimino" npm run setup` the first time. It never changes an existing `.env`, and it refuses any database that is not on your computer.

Create a user through the sign-up page and sign in with your email and password. To make yourself an admin, add your address to `ADMIN_EMAILS` in `.env` before signing in.

### Load the full exercise library (optional)

The seed adds a small starter set. This imports about 870 exercises from the public-domain [free-exercise-db](https://github.com/yuhonas/free-exercise-db):

```bash
npx ts-node scripts/import-free-exercise-db.ts
```

### Optional features

The app runs with only the settings that `npm run setup` writes: `DATABASE_URL`, `NEXTAUTH_URL` and `NEXTAUTH_SECRET`. Every other feature switches itself off, or reports that it is not configured, until you add its keys to `.env`:

| Feature | Variables |
| --- | --- |
| Massichat and AI suggestions | `OPENAI_API_KEY` or `MISTRAL_API_KEY` |
| Google and social sign-in | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and others |
| Email | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_NAME`, or `RESEND_API_KEY` |
| Emails about reported members | `MODERATION_EMAIL` (otherwise `SMTP_USER`) |
| Erasing deleted accounts after 30 days | `CRON_SECRET`, and a daily request to `/api/cron/purge-deleted-accounts` |
| File storage | `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| Payments | `MOLLIE_API_KEY`, `STRIPE_*` |

### Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run type-check` | Check TypeScript types |
| `npm run build` | Build for production |
| `npm run db:studio` | Browse the database |

## Public API

Every instance serves an open, read-only JSON API at `/api/v1`: exercises, training programmes with their workouts, public teams and Eurostat fitness figures. No key is needed; a free key raises the rate limit.

The same data is available to AI assistants through a Model Context Protocol server at `/api/mcp` (no key needed). `/api/mcp/me` adds the signed-in person's own workout log behind an OAuth 2.1 sign-in. The page at `/mcp` explains how to connect Claude, ChatGPT and others.

```bash
curl "http://localhost:3000/api/v1/exercises?q=squat&page_size=2"
```

- Reference and a live console: `/developers`
- Contract (OpenAPI 3.1): `/api/v1/openapi.json`
- Code: `src/lib/public-api/` (plumbing, resources, contract) and `src/app/api/v1/` (routes)
- Proof: `scripts/api-smoke.sh` checks every endpoint, the error paths, paging and that no response carries private data

A signed-in user can also read their own workout log at `/api/v1/me/workout-sets` and `/api/v1/me/workout-sessions`, with a key they created with the workout log permission. It is opt-in per key and only ever returns the key owner's data.

The API only serves content that may be redistributed, each record carrying its `source` and `license`. Keys live in the `api_keys` table (`prisma/manual/2026-11-18_api_keys.sql`, or `npx prisma db push`). The hosted instance is at `https://massimino.fitness/api/v1`.

## Project layout

```
src/app          Pages and API routes (App Router)
src/components   React components
src/services     Business logic
src/core         Auth, database and integrations
src/templates    Training programme templates (JSON)
prisma           Database schema, migrations and seeds
data/knowledge   Server-only knowledge files for the AI features
public           Static files, served to anyone
```

## What this repository doesn't include

This is the application code, published from the main project as a fresh start. It doesn't include:

- **Secrets or production data:** you bring your own keys and your own database
- **Licensed course material:** the hosted service draws on licensed text that can't be redistributed, so the AI features have less to draw on here (see [`data/knowledge/README.md`](data/knowledge/README.md))
- **Partner logos and personal photos:** these are flat-colour images marked "Placeholder"

## Known limitations

- There's no automated test suite yet, so CI checks types and the build. Tests are a great first contribution.
- The committed migrations don't cover the full schema, so use `prisma db push` for local databases.
- A few programme cards point to images that don't exist yet.

## Contributing

Everyone works on a branch, and `main` only changes through pull requests. [CONTRIBUTING.md](CONTRIBUTING.md) explains how. Please report security problems privately, as described in [SECURITY.md](SECURITY.md).

## Licence

The code is licensed under the [Apache License 2.0](LICENSE). The Massimino and Beresol names and logos, and some third-party media, aren't covered: see [NOTICE](NOTICE). If you run a public fork, please use your own branding and legal pages.

Massimino offers general fitness information and isn't medical advice.
