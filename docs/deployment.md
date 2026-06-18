# Production Deployment

Deploys as three Docker containers: PostgreSQL, Next.js app, and nginx.

## Prerequisites on the server

- Docker Engine 24+
- Docker Compose v2
- A domain name pointed at the server (for TLS)
- Ports 80 and 443 open in the firewall

## Step 1 — Transfer files

```bash
git clone <repo-url> /opt/career-tracker
cd /opt/career-tracker
```

Or `scp` a tarball if Git access isn't available.

## Step 2 — Configure environment

```bash
cp .env.example .env
nano .env
```

Set:
- `DATABASE_URL` — use the internal Docker hostname: `postgresql://postgres:STRONG_PASSWORD@db:5432/career_tracker`
- `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`
- `NEXTAUTH_URL` — your public URL, e.g. `https://careers.yourschool.edu`
- `LLM_API_KEY` and `LLM_API_URL` — only needed if the AI summary feature is enabled

## Step 3 — Configure nginx

Edit `nginx.conf` and replace `yourdomain.edu` with your actual domain.

Place your TLS certificate and key at:
- `/etc/ssl/certs/career-tracker.crt`
- `/etc/ssl/private/career-tracker.key`

Or use Let's Encrypt (requires certbot installed on the host and DNS set up first).

## Step 4 — Build and start

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

First run takes a few minutes to build the Next.js image.

## Step 5 — Initialize the database

Run once after first deploy:

```bash
docker compose -f docker-compose.prod.yml exec app npx prisma migrate deploy
```

To create the initial admin account, run the seed (creates 10 demo students — remove this in production or replace with a minimal admin-only seed):

```bash
docker compose -f docker-compose.prod.yml exec app npx tsx prisma/seed.ts
```

Or create the admin manually via the API after signing in with the seeded credentials.

## Step 6 — Verify

```bash
curl -I https://yourdomain.edu
# Should return HTTP/2 200
```

## PostgreSQL backups

Add a cron job on the host:

```bash
# /etc/cron.d/career-tracker-backup
0 2 * * * root docker exec career-tracker-db-1 pg_dump -U postgres career_tracker | gzip > /backups/career-tracker-$(date +%Y%m%d).sql.gz
```

Keep at least 7 days of backups and store a copy off-server (S3, university storage, etc.).

## Updating the app

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build app
docker compose -f docker-compose.prod.yml exec app npx prisma migrate deploy
```

The `db` and `nginx` containers don't need to restart unless their config changed.

## Viewing logs

```bash
docker compose -f docker-compose.prod.yml logs -f app
docker compose -f docker-compose.prod.yml logs -f db
```
