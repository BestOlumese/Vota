# Concern: Security & Auth
## Vota Voting Platform

---

## Auth Security Rules

1. **Session checks** — Always use `auth.api.getSession({ headers: await headers() })` in Server Components. Never trust client-side state for security decisions.

2. **Role checks** — Always check `session.user.role === 'admin'` in every admin Server Action. Never rely on `proxy.ts` alone.

3. **Email verification** — `requireEmailVerification: true` is set. Voters without verified email are redirected to `/verify-email` by `proxy.ts`.

4. **Never expose BETTER_AUTH_SECRET** — it must never appear in any client bundle. No `NEXT_PUBLIC_` prefix.

5. **Double-vote prevention** — Three-layer system: proxy.ts + Server Action check + DB unique constraint.

---

## API Security Rules

1. All Server Actions must validate the session at the top:
```typescript
const session = await auth.api.getSession({ headers: await headers() })
if (!session) throw new Error('Unauthorized')
if (session.user.role !== 'admin') throw new Error('Forbidden') // admin-only actions
```

2. All route handlers returning sensitive data must check session:
```typescript
if (!session || session.user.role !== 'admin') {
  return Response.json({ error: 'Unauthorized' }, { status: 401 })
}
```

3. Never trust `params` or `searchParams` without validation — always sanitize with Zod.

---

## Input Validation Rules

1. ALL form data must pass through Zod validation before DB operations
2. Use `.safeParse()` in Server Actions to get typed error objects
3. Never insert unsanitized user input into SQL queries (Drizzle prevents this via parameterized queries)
4. Validate UUIDs: always use `z.string().uuid()` for ID fields

---

## Sensitive Data Rules

1. **Never log passwords, tokens, or session data**
2. **Never include vote selections of other users** in any API response to voters
3. **Hide results** (`voteItems` counts) from voters when `poll.status !== 'revealed'`
4. **Email addresses** are only visible to admin, never to voters

---

## Environment Variable Security

| Variable | Public? | Notes |
|---|---|---|
| `POSTGRES_URL` | ❌ Never | Server-only |
| `BETTER_AUTH_SECRET` | ❌ Never | Server-only |
| `RESEND_API_KEY` | ❌ Never | Server-only |
| `INNGEST_SIGNING_KEY` | ❌ Never | Server-only |
| `NEXT_PUBLIC_APP_URL` | ✅ OK | Just the domain |
