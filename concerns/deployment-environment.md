# Concern: Deployment & Environment
## Vota Voting Platform

---

## Deployment Target: Vercel

All deployment is to Vercel. No custom Docker or VPS setup.

---

## Required Environment Variables (Vercel Dashboard)

```
POSTGRES_URL                  ← from Vercel Postgres integration
POSTGRES_URL_NON_POOLING      ← from Vercel Postgres integration
BETTER_AUTH_SECRET            ← 64-char random string
BETTER_AUTH_URL               ← https://your-production-domain.vercel.app
INNGEST_EVENT_KEY             ← from Inngest dashboard (production)
INNGEST_SIGNING_KEY           ← from Inngest dashboard (production)
RESEND_API_KEY                ← from Resend dashboard
NEXT_PUBLIC_APP_URL           ← https://your-production-domain.vercel.app
```

**Remove `INNGEST_DEV=1` from production.** It must only exist in `.env.local`.

---

## Pre-Deployment Checklist

- [ ] `npm run build` passes with zero errors
- [ ] `npm run db:migrate` run against production Postgres
- [ ] All env vars added to Vercel dashboard
- [ ] Admin seed script run against production DB
- [ ] Inngest production app URL registered in Inngest dashboard: `https://domain.com/api/inngest`
- [ ] Resend domain verified (DNS records set)
- [ ] `BETTER_AUTH_URL` updated to production URL

---

## Vercel Postgres Notes

- The Vercel Postgres integration automatically provides `POSTGRES_URL` etc.
- Use `POSTGRES_URL` for runtime queries
- Use `POSTGRES_URL_NON_POOLING` for migrations only

---

## Inngest Production Setup

1. Create production app in Inngest dashboard
2. Copy `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` to Vercel env vars
3. After first deploy, go to Inngest dashboard → Apps → Sync app: `https://yourdomain.com/api/inngest`
4. Verify all functions appear in the Inngest dashboard

---

## Branch Strategy

- `main` → deploys to production
- `develop` → preview deploys
- Never push directly to `main` — use PRs
