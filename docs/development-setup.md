# Development Setup

## Prerequisites

- Node.js 20+
- Docker Desktop (for PostgreSQL)
- Git

## Setup

```bash
git clone <repo-url>
cd career-tracker
cp .env.example .env
npm install
```

Edit `.env` with your values (the defaults work for local Docker).

## Start the database

```bash
docker compose up -d db
```

Wait a few seconds for PostgreSQL to start, then:

```bash
npx prisma migrate dev
npm run prisma:seed
```

## Start the app

```bash
npm run dev
```

Open http://localhost:3000

**Login credentials (seed data):**
- Admin: `admin@example.edu` / `Admin1234!`
- Advisor 1: `j.smith@example.edu` / `Advisor1234!`
- Advisor 2: `m.chen@example.edu` / `Advisor1234!`

## Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run typecheck` | TypeScript type check |
| `npm run lint` | ESLint |
| `npm run prisma:studio` | Open Prisma Studio (DB GUI) |
| `npm run prisma:seed` | Re-run seed (idempotent) |
| `npm run prisma:migrate` | Run new migration |

## Making a schema change

1. Edit `prisma/schema.prisma`
2. `npx prisma migrate dev --name describe-your-change`
3. `npx prisma generate` (auto-runs with migrate, but run manually if needed)
4. Commit both `prisma/schema.prisma` and the new migration file

## Code patterns

Every feature follows the same pattern. Read one example first:

- **API route**: `src/app/api/students/route.ts`
- **Server page**: `src/app/(dashboard)/students/page.tsx`
- **Client form**: `src/components/students/student-form.tsx`

All API routes:
1. Check session → 401 if missing
2. Check role → 403 if insufficient
3. Parse input with Zod → 400 with errors
4. Query Prisma → 404 if not found
5. Return `{ data }` on success or `{ error }` on failure
