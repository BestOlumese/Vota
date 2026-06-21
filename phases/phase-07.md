# Phase 07 — Poll Lifecycle & Auto-Reveal (Inngest)
## Vota Voting Platform

> **Prerequisite:** Phase 6 complete. `npm run build` passes with zero errors.
> **References:** `features/voting-engine.md`, `concerns/performance-caching.md`

---

## Objective

Implement the Inngest-powered background job system. When a poll's `endAt` time passes, Inngest automatically flips status from `ended` → `revealed`, making results visible. Also handles the 24-hour advance warning notification.

---

## Checklist

- [ ] Inngest client created at `src/inngest/client.ts`
- [ ] `pollAutoReveal` function created and registered
- [ ] `pollClosingSoon` function with 24h sleep
- [ ] Inngest route handler at `/api/inngest/route.ts`
- [ ] Inngest event sent when admin creates a poll (in createPoll action)
- [ ] `INNGEST_DEV=1` in `.env.local` for local testing
- [ ] Inngest Dev Server runs (`npx inngest dev`)
- [ ] Manual test: create poll with near-future endAt, confirm status flips

---

## Step 1 — Inngest Client

```typescript
// src/inngest/client.ts
import { Inngest } from 'inngest'

export const inngest = new Inngest({
  id: 'vota',
  name: 'Vota Voting Platform',
})
```

---

## Step 2 — Poll Auto-Reveal Function

```typescript
// src/inngest/functions/poll-auto-reveal.ts
import { inngest } from '../client'
import { db } from '@/db'
import { polls, votes, user } from '@/db/schema'
import { eq, count } from 'drizzle-orm'

export const pollAutoReveal = inngest.createFunction(
  {
    id: 'poll-auto-reveal',
    name: 'Auto-reveal poll results at end time',
    retries: 3,
  },
  { event: 'poll/scheduled.end' },
  async ({ event, step }) => {
    const { pollId } = event.data as { pollId: string }

    // Flip status to revealed
    await step.run('flip-to-revealed', async () => {
      await db
        .update(polls)
        .set({ status: 'revealed' })
        .where(eq(polls.id, pollId))
    })

    // Trigger results notification
    await step.sendEvent('send-results-emails', {
      name: 'poll/results.ready',
      data: { pollId },
    })

    return { pollId, status: 'revealed' }
  }
)
```

---

## Step 3 — Poll Closing Soon Function (24h Warning)

```typescript
// src/inngest/functions/poll-closing-soon.ts
import { inngest } from '../client'

export const pollClosingSoon = inngest.createFunction(
  { id: 'poll-closing-soon', name: 'Send 24h closing warning' },
  { event: 'poll/closing.soon' },
  async ({ event, step }) => {
    const { pollId, endAt } = event.data as { pollId: string; endAt: string }

    // Sleep until 24 hours before end
    const warningTime = new Date(endAt).getTime() - 24 * 60 * 60 * 1000
    await step.sleepUntil('wait-for-warning-time', new Date(warningTime))

    await step.sendEvent('notify-voters', {
      name: 'poll/closing.warning',
      data: { pollId },
    })
  }
)
```

---

## Step 4 — Inngest Route Handler

```typescript
// src/app/api/inngest/route.ts
import { serve } from 'inngest/next'
import { inngest } from '@/inngest/client'
import { pollAutoReveal } from '@/inngest/functions/poll-auto-reveal'
import { pollClosingSoon } from '@/inngest/functions/poll-closing-soon'

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [pollAutoReveal, pollClosingSoon],
})
```

---

## Step 5 — Schedule Events When Poll Is Created

In `createPoll` server action (Phase 04), add after inserting to DB:

```typescript
// Schedule auto-reveal at exact end time
await inngest.send({
  name: 'poll/scheduled.end',
  data: { pollId: newPoll.id },
  ts: new Date(endAt).getTime(),
})

// Schedule 24h warning
await inngest.send({
  name: 'poll/closing.soon',
  data: { pollId: newPoll.id, endAt: endAt.toISOString() },
})
```

---

## Step 6 — Local Testing

```bash
# Terminal 1: Next.js dev server
npm run dev

# Terminal 2: Inngest dev server
npx inngest dev -u http://localhost:3000/api/inngest
```

Open http://localhost:8288 to see Inngest dashboard.
Create a poll with endAt = 2 minutes from now. Watch status flip to 'revealed'.

---

## Next Phase

→ Proceed to `phases/phase-08.md`
