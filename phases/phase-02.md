# Phase 02 — Database Schema & Drizzle Setup
## Vota Voting Platform

> **Prerequisite:** Phase 01 complete. `npm run build` passes with zero errors.
> **References:** `concerns/database-migrations.md`

---

## Objective

Connect Vercel Postgres (Neon-backed), define the complete Drizzle ORM schema for all Vota tables, run the initial migration, and verify the database is accessible.

---

## Checklist

- [ ] Vercel Postgres database created and linked to project
- [ ] `POSTGRES_URL` and `POSTGRES_URL_NON_POOLING` added to `.env.local`
- [ ] DB client created at `src/db/index.ts`
- [ ] Full schema defined at `src/db/schema.ts`
- [ ] Drizzle relations defined
- [ ] `npm run db:generate` runs without errors
- [ ] `npm run db:migrate` runs without errors
- [ ] `npm run db:studio` opens and shows all tables

---

## Step 1 — Create Vercel Postgres Database

1. Go to your Vercel project dashboard
2. Navigate to **Storage** tab
3. Click **Create Database** → select **Postgres** (powered by Neon)
4. Name it `vota-db`, region closest to your users
5. Click **Create & Continue**
6. Go to `.env.local` tab and copy all variables

Your `.env.local` should now have:
```bash
POSTGRES_URL="postgres://..."
POSTGRES_URL_NON_POOLING="postgres://..."
POSTGRES_USER="..."
POSTGRES_HOST="..."
POSTGRES_PASSWORD="..."
POSTGRES_DATABASE="..."
```

---

## Step 2 — Create the Database Client

```typescript
// src/db/index.ts
import { drizzle } from 'drizzle-orm/vercel-postgres'
import * as schema from './schema'

export const db = drizzle({ schema })

// Export schema for use in other files
export { schema }
```

---

## Step 3 — Create the Full Schema

> **Rule:** All tables in one file (`schema.ts`). Never split tables across files.

```typescript
// src/db/schema.ts
import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  pgEnum,
  uuid,
  numeric,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── Enums ────────────────────────────────────────────────────────────────────

export const pollTypeEnum = pgEnum('poll_type', [
  'single',
  'multiple',
  'ranked',
  'yesno',
  'rating',
])

export const pollStatusEnum = pgEnum('poll_status', [
  'draft',
  'active',
  'ended',
  'revealed',
])

export const userRoleEnum = pgEnum('user_role', ['admin', 'voter'])

// ─── Better Auth Tables (DO NOT rename or restructure) ────────────────────────

export const user = pgTable('user', {
  id:            text('id').primaryKey(),
  name:          text('name').notNull(),
  email:         text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image:         text('image'),
  role:          userRoleEnum('role').notNull().default('voter'),
  createdAt:     timestamp('created_at').notNull().defaultNow(),
  updatedAt:     timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export const session = pgTable('session', {
  id:        text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token:     text('token').notNull().unique(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId:    text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export const account = pgTable('account', {
  id:                  text('id').primaryKey(),
  accountId:           text('account_id').notNull(),
  providerId:          text('provider_id').notNull(),
  userId:              text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken:         text('access_token'),
  refreshToken:        text('refresh_token'),
  idToken:             text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope:               text('scope'),
  password:            text('password'),
  createdAt:           timestamp('created_at').notNull().defaultNow(),
  updatedAt:           timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export const verification = pgTable('verification', {
  id:         text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value:      text('value').notNull(),
  expiresAt:  timestamp('expires_at').notNull(),
  createdAt:  timestamp('created_at').notNull().defaultNow(),
  updatedAt:  timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

// ─── Polls ────────────────────────────────────────────────────────────────────

export const polls = pgTable(
  'polls',
  {
    id:          uuid('id').primaryKey().defaultRandom(),
    title:       text('title').notNull(),
    description: text('description'),
    type:        pollTypeEnum('type').notNull(),
    status:      pollStatusEnum('status').notNull().default('draft'),
    slug:        text('slug').notNull().unique(), // for shareable links
    startAt:     timestamp('start_at').notNull(),
    endAt:       timestamp('end_at').notNull(),
    createdBy:   text('created_by').notNull().references(() => user.id),
    createdAt:   timestamp('created_at').notNull().defaultNow(),
    updatedAt:   timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index('polls_status_idx').on(table.status),
    index('polls_end_at_idx').on(table.endAt),
    index('polls_slug_idx').on(table.slug),
  ]
)

// ─── Poll Options ──────────────────────────────────────────────────────────────

export const pollOptions = pgTable(
  'poll_options',
  {
    id:       uuid('id').primaryKey().defaultRandom(),
    pollId:   uuid('poll_id').notNull().references(() => polls.id, { onDelete: 'cascade' }),
    text:     text('text').notNull(),
    position: integer('position').notNull().default(0), // display order
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('options_poll_id_idx').on(table.pollId),
  ]
)

// ─── Votes ────────────────────────────────────────────────────────────────────

export const votes = pgTable(
  'votes',
  {
    id:        uuid('id').primaryKey().defaultRandom(),
    pollId:    uuid('poll_id').notNull().references(() => polls.id, { onDelete: 'cascade' }),
    userId:    text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    // One vote per user per poll — ENFORCED at DB level
    uniqueIndex('votes_user_poll_unique').on(table.userId, table.pollId),
    index('votes_poll_id_idx').on(table.pollId),
    index('votes_user_id_idx').on(table.userId),
  ]
)

// ─── Vote Items (individual option selections within a vote) ──────────────────

export const voteItems = pgTable(
  'vote_items',
  {
    id:       uuid('id').primaryKey().defaultRandom(),
    voteId:   uuid('vote_id').notNull().references(() => votes.id, { onDelete: 'cascade' }),
    optionId: uuid('option_id').notNull().references(() => pollOptions.id, { onDelete: 'cascade' }),
    // For ranked polls: position/rank the voter assigned (1 = first choice)
    rank:     integer('rank'),
    // For rating polls: the star rating given (1–5)
    rating:   integer('rating'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('vote_items_vote_id_idx').on(table.voteId),
  ]
)

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(user, ({ many }) => ({
  votes: many(votes),
  polls: many(polls),
  sessions: many(session),
  accounts: many(account),
}))

export const pollsRelations = relations(polls, ({ one, many }) => ({
  createdBy: one(user, { fields: [polls.createdBy], references: [user.id] }),
  options: many(pollOptions),
  votes: many(votes),
}))

export const pollOptionsRelations = relations(pollOptions, ({ one, many }) => ({
  poll: one(polls, { fields: [pollOptions.pollId], references: [polls.id] }),
  voteItems: many(voteItems),
}))

export const votesRelations = relations(votes, ({ one, many }) => ({
  poll: one(polls, { fields: [votes.pollId], references: [polls.id] }),
  user: one(user, { fields: [votes.userId], references: [user.id] }),
  items: many(voteItems),
}))

export const voteItemsRelations = relations(voteItems, ({ one }) => ({
  vote: one(votes, { fields: [voteItems.voteId], references: [votes.id] }),
  option: one(pollOptions, { fields: [voteItems.optionId], references: [pollOptions.id] }),
}))
```

---

## Step 4 — Generate Better Auth Schema Additions

```bash
npx @better-auth/cli@latest generate --config src/lib/auth.ts
```

> This may add additional fields. Merge any additions into `schema.ts` and do NOT overwrite the tables we defined above.

---

## Step 5 — Generate and Run Migration

```bash
# Generate SQL migration files
npm run db:generate

# Apply to Vercel Postgres
npm run db:migrate
```

If `db:migrate` fails, try push for first-time setup:
```bash
npm run db:push
```

---

## Step 6 — Verify in Drizzle Studio

```bash
npm run db:studio
```

Open the Studio URL and verify these tables exist:
- `user`
- `session`
- `account`
- `verification`
- `polls`
- `poll_options`
- `votes`
- `vote_items`

And these enums:
- `poll_type`
- `poll_status`
- `user_role`

---

## Step 7 — Create a DB Health Check Route

```typescript
// src/app/api/health/route.ts
import { db } from '@/db'
import { sql } from 'drizzle-orm'

export async function GET() {
  try {
    await db.execute(sql`SELECT 1`)
    return Response.json({ status: 'ok', db: 'connected' })
  } catch (error) {
    return Response.json({ status: 'error', db: 'disconnected' }, { status: 500 })
  }
}
```

Test: `curl http://localhost:3000/api/health`
Expected: `{"status":"ok","db":"connected"}`

---

## Schema Rules (NEVER Break These)

1. **Never drop a column** in a migration — mark it nullable and stop using it
2. **Never rename a column** — add a new one, migrate data, drop old
3. **Never remove an enum value** once added
4. **Always use uuid** for Vota-owned primary keys (not serial integers)
5. **Better Auth tables** use `text` PKs — do not change this
6. **The unique index** `votes_user_poll_unique` is your double-vote prevention — never remove it
7. **Always run `db:generate`** before `db:migrate` — never write raw SQL for schema changes
8. **Never use `db:push` in production** — always use migration files

---

## Common Errors in Phase 02

| Error | Fix |
|---|---|
| `POSTGRES_URL must be defined` | Check `.env.local` has the correct key |
| `type "poll_type" already exists` | Enum created in previous push — run `db:migrate` not `db:push` |
| `unique constraint "votes_user_poll_unique" violation` | Working as intended — voter already voted |
| Drizzle Studio shows empty tables | Migration didn't run — check `migrations/` folder for SQL files |
| `Cannot find module '@vercel/postgres'` | Run `npm install @vercel/postgres` |

---

## Next Phase

→ Proceed to `phases/phase-03.md` — Authentication System (Better Auth)
