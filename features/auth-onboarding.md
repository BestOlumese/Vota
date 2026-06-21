# Feature: Auth & Onboarding

## Roles
| Role | Capabilities |
|---|---|
| admin | Create/manage polls, view all results, export data |
| voter | Register, vote once per poll, see own vote, see revealed results |

## Auth Flow
```
Register → Verification email → Click link → Auto sign-in → /dashboard
Login → Verified? → /dashboard
Login → Not verified? → /verify-email
```

## Admin Account
Created via `scripts/seed-admin.ts` — NOT through the registration page.
The register page is voter-only. Role defaults to 'voter'.

## Server Component Auth Check
```typescript
const session = await auth.api.getSession({ headers: await headers() })
if (!session) redirect('/login')
if (session.user.role !== 'admin') redirect('/dashboard')
```

## Client Component Auth Check
```typescript
const { data: session, isPending } = useSession()
if (isPending) return <LoadingSpinner />
if (!session) return null
```

## Session Settings
```
expiresIn: 7 days
updateAge: 1 day
cookieCache: 5 minutes
```
