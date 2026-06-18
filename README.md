# CS Career Readiness Tracker

A web application for tracking the career readiness of CS majors and AI Certificate students. Used by faculty advisors and career advisors.

## Quick start

```bash
cp .env.example .env
npm install
docker compose up -d db
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

Open http://localhost:3000

**Seed credentials:**
- Admin: `admin@example.edu` / `Admin1234!`
- Advisor: `j.smith@example.edu` / `Advisor1234!`

See [docs/development-setup.md](docs/development-setup.md) for full setup instructions.

## Tech stack

- **Next.js 16** (App Router, Server Components)
- **PostgreSQL 16** via Prisma 7
- **NextAuth v4** (JWT sessions, credentials provider)
- **Tailwind CSS v4**
- **Docker Compose** for local development and production

## Features

- Student roster with search, filter, and pagination
- Career readiness tracking (resume, LinkedIn, GitHub status)
- Career milestone checklist (9 milestone types)
- Project, experience, and certification tracking
- Advisor notes with type filtering
- AI-generated career summaries
- CSV import for bulk student onboarding
- Analytics dashboard with program and experience breakdowns
- CSV export of all student data
- Role-based access (ADMIN / ADVISOR)

## Docs

- [Development setup](docs/development-setup.md)
- [CSV import format](docs/import-format.md)
- [Production deployment](docs/deployment.md)
