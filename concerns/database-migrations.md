# Concern: Database Rules & Migration Safety
## Vota Voting Platform

---

## Golden Rules

1. **Always generate migration files** with `npm run db:generate` — never write raw SQL
2. **Never use `db:push` in production** — only in local dev
3. **Never drop columns** — mark as nullable and deprecate
4. **Never rename columns** — add new, migrate data, remove old (separate PRs)
5. **Never delete enum values** once they're in production
6. **Always run `db:generate` then `db:migrate`** in that order
7. **Test migrations on a staging DB** before running on production

---

## Migration Commands

```bash
# After changing schema.ts:
npm run db:generate   # creates SQL in /migrations folder

# Apply to connected database:
npm run db:migrate    # runs all pending migrations

# Dev only — skips migration files:
npm run db:push       # NOT for production

# Inspect the database visually:
npm run db:studio
```

---

## Schema Change Checklist

- [ ] Changed `src/db/schema.ts` only (no other files)
- [ ] Ran `npm run db:generate` and reviewed the generated SQL
- [ ] No destructive operations (DROP COLUMN, DROP TABLE) in the SQL
- [ ] Ran `npm run db:migrate` successfully
- [ ] Ran `npm run db:studio` and confirmed schema looks correct
- [ ] `npm run build` still passes

---

## Better Auth Schema

Better Auth manages the `user`, `session`, `account`, `verification` tables. When Better Auth is updated:
```bash
npx @better-auth/cli@latest generate --config src/lib/auth.ts
```
Review the output carefully and merge changes into `schema.ts`.

---

## Connection in Serverless

For Vercel (serverless), use the Vercel Postgres driver which handles connection pooling:
```typescript
import { drizzle } from 'drizzle-orm/vercel-postgres'
export const db = drizzle({ schema })
```
Do NOT use raw `pg.Pool` in serverless — connections are not reused between invocations.
