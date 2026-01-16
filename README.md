# Pipeline — Real-Time Interview CRM

Pipeline is a production-lean, deployable job search CRM built with **Next.js (App Router)**, **Convex**, **TypeScript**, and **Tailwind**.

It’s designed to demonstrate real-world SaaS patterns:

- Auth-scoped multi-tenant data access
- Relational data modeling (companies → roles → interviews/tasks)
- Real-time UI updates via Convex subscriptions
- Audit logging (activity feed)
- Scheduled automation via Convex cron jobs

## Screenshots

Add screenshots here once you’ve taken them:

- `docs/screenshots/pipeline.png`
- `docs/screenshots/company.png`
- `docs/screenshots/role.png`

## Tech Stack

- Next.js App Router + React
- Convex database + server functions (queries/mutations) + cron jobs
- Convex Auth (password auth by default)
- TypeScript
- Tailwind CSS

## Local Development

Prereqs:

- Node.js 18+ recommended
- A Convex project (created on first run)

Install and run:

```bash
npm install
npm run dev
```

This runs:

- Next.js frontend (`next dev`)
- Convex backend (`convex dev`)

## Demo Data

After signing in, go to `/dashboard/pipeline` and click **Seed demo data**.

This inserts:

- 3 companies
- 6 roles
- 5 contacts
- 4 interviews
- 6 activity events
- a couple of tasks

## Routes

All `/dashboard/*` routes require authentication.

- `/dashboard/pipeline` — Kanban pipeline board (drag roles between columns)
- `/dashboard/companies` — Company list
- `/dashboard/companies/[id]` — Company detail (roles, contacts, notes, activity)
- `/dashboard/roles/[id]` — Role detail (status, interviews, notes, tasks, activity)
- `/dashboard/activity` — Global live activity feed
- `/dashboard/tasks` — Follow-up tasks (create, complete, delete)

## High-Level Architecture

- **Frontend**: Next.js App Router renders authenticated dashboard pages. Client components subscribe to Convex queries for live data.
- **Backend**: Convex tables model the CRM entities. Queries/mutations enforce user scoping using `ctx.auth.userId` (via `requireUserId`).
- **Audit Log**: Business events insert `activity` rows for a chronological feed.
- **Automation**: A Convex cron job periodically flags overdue tasks by inserting `task_overdue` activity events.

## Data Model (Convex)

Tables live in `convex/schema.ts`:

- `companies`, `roles`, `contacts`, `interviews`, `notes`, `tasks`, `activity`
- All records include `userId` to enforce per-user tenancy

## Deployment

- Deploy the frontend to Vercel (or similar)
- Deploy Convex via `npx convex deploy`

## License

MIT (or your preferred license)
