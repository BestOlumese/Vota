# Concern: Performance & Caching Strategy
## Vota Voting Platform

---

## Next.js 16 Caching — Opt-In Only

In Next.js 16, **nothing is cached by default**. Every fetch and DB call is dynamic unless you explicitly opt in with `'use cache'`.

---

## What to Cache

```typescript
// Cache poll list (refreshes every 60 seconds)
async function getActivePolls() {
  'use cache'
  // cacheLife('60s')  -- optional fine-grained control
  return db.select().from(polls).where(eq(polls.status, 'active'))
}

// Cache individual poll details (refreshes when poll changes)
async function getPoll(id: string) {
  'use cache'
  // cacheTag(`poll-${id}`)
  return db.select().from(polls).where(eq(polls.id, id))
}
```

---

## What NEVER to Cache

- Vote counts during an active poll (always dynamic — voters expect real-time)
- User session data
- Admin dashboard stats (should always be fresh)
- The voting UI (must always show current user's vote status)

---

## Cache Invalidation

```typescript
// After updating a poll:
import { revalidatePath, revalidateTag } from 'next/cache'

revalidatePath('/admin/polls')
revalidatePath(`/admin/polls/${pollId}`)
// revalidateTag(`poll-${pollId}`)  -- if using cacheTag
```

---

## TanStack Query Stale Times

```typescript
// Active polls list: 30 seconds (polls don't change that fast)
staleTime: 30_000

// Individual poll: 60 seconds
staleTime: 60_000

// Vote results (when revealed): 5 minutes (rarely changes after reveal)
staleTime: 5 * 60_000

// My vote (voter's own): Infinity (never changes once cast)
staleTime: Infinity
```

---

## Database Query Optimization

1. Always use `index()` on frequently filtered columns (already done in schema)
2. Never `SELECT *` — always select specific columns in production queries
3. Use `.limit()` for list queries: `db.select().from(polls).limit(50)`
4. For the voter dashboard, batch queries: get polls + my votes in parallel with `Promise.all()`

```typescript
const [activePolls, myVotes] = await Promise.all([
  db.select().from(polls).where(eq(polls.status, 'active')),
  db.select({ pollId: votes.pollId }).from(votes).where(eq(votes.userId, userId)),
])
```
