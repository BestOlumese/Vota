# Phase 05 — Voter Dashboard & Poll Browsing
## Vota Voting Platform

> **Prerequisite:** Phase 04 complete. Admin can create polls.
> **References:** `features/voter-dashboard.md`, `concerns/performance-caching.md`

---

## Objective

Build the voter-facing dashboard where verified voters can browse active polls, see their voting history, and access polls. Results are hidden until revealed.

---

## Checklist

- [ ] Voter layout with top navigation
- [ ] Dashboard page with active polls list
- [ ] Poll card component (no results shown unless status=revealed)
- [ ] My votes page (what the voter personally voted for)
- [ ] TanStack Query hooks for poll data
- [ ] Zustand UI store for selected poll state
- [ ] Empty states for no polls
- [ ] Responsive layout (mobile first)

---

## Step 1 — Voter Layout

```tsx
// src/app/(voter)/layout.tsx
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import VoterNav from '@/components/voter/voter-nav'

export default async function VoterLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/login')
  if (!session.user.emailVerified) redirect('/verify-email')

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <VoterNav user={session.user} />
      <main className="max-w-4xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  )
}
```

---

## Step 2 — TanStack Query Hooks

```typescript
// src/hooks/use-polls.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export function useActivePolls() {
  return useQuery({
    queryKey: ['polls', 'active'],
    queryFn: async () => {
      const res = await fetch('/api/polls?status=active')
      if (!res.ok) throw new Error('Failed to fetch polls')
      return res.json()
    },
    staleTime: 30_000, // 30 seconds
  })
}

export function usePoll(pollId: string) {
  return useQuery({
    queryKey: ['poll', pollId],
    queryFn: async () => {
      const res = await fetch(`/api/polls/${pollId}`)
      if (!res.ok) throw new Error('Failed to fetch poll')
      return res.json()
    },
  })
}

export function useMyVote(pollId: string) {
  return useQuery({
    queryKey: ['my-vote', pollId],
    queryFn: async () => {
      const res = await fetch(`/api/polls/${pollId}/my-vote`)
      if (!res.ok) throw new Error('Failed to fetch vote')
      return res.json()
    },
  })
}
```

---

## Step 3 — Polls API Route

```typescript
// src/app/api/polls/route.ts
import { db } from '@/db'
import { polls } from '@/db/schema'
import { auth } from '@/lib/auth'
import { eq, and, gte } from 'drizzle-orm'
import { headers } from 'next/headers'

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')

  const results = await db
    .select()
    .from(polls)
    .where(status ? eq(polls.status, status as any) : undefined)
    .orderBy(polls.startAt)

  return Response.json(results)
}
```

---

## Step 4 — Poll Card Component

```tsx
// src/components/polls/poll-card.tsx
import Link from 'next/link'
import { Clock, Users, ChevronRight } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Poll } from '@/types'

const STATUS_STYLES = {
  draft:    'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
  active:   'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  ended:    'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  revealed: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
}

const STATUS_LABELS = {
  draft: 'Draft', active: 'Active', ended: 'Ended', revealed: 'Results Live',
}

export function PollCard({ poll, hasVoted }: { poll: Poll; hasVoted: boolean }) {
  return (
    <Link href={`/polls/${poll.id}`} className="block group">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 hover:border-[#CBD5E1] hover:shadow-sm transition-all">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-label px-2 py-0.5 rounded-full border ${STATUS_STYLES[poll.status]}`}>
                {STATUS_LABELS[poll.status]}
              </span>
              {hasVoted && (
                <span className="text-label px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
                  Voted
                </span>
              )}
            </div>
            <h3 className="text-h4 text-[#0F172A] truncate">{poll.title}</h3>
            {poll.description && (
              <p className="text-small text-[#475569] mt-1 line-clamp-2">{poll.description}</p>
            )}
            <div className="flex items-center gap-4 mt-3">
              <span className="flex items-center gap-1.5 text-caption text-[#94A3B8]">
                <Clock className="w-3.5 h-3.5" />
                Ends {formatDistanceToNow(new Date(poll.endAt), { addSuffix: true })}
              </span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors flex-shrink-0 mt-1" />
        </div>
      </div>
    </Link>
  )
}
```

---

## Step 5 — Dashboard Page

```tsx
// src/app/(voter)/dashboard/page.tsx
import { db } from '@/db'
import { polls, votes } from '@/db/schema'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { eq, inArray } from 'drizzle-orm'
import { PollCard } from '@/components/polls/poll-card'

export default async function VoterDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  const activePolls = await db
    .select()
    .from(polls)
    .where(eq(polls.status, 'active'))

  // Get which polls this user has voted on
  const userVotes = await db
    .select({ pollId: votes.pollId })
    .from(votes)
    .where(eq(votes.userId, session!.user.id))

  const votedPollIds = new Set(userVotes.map((v) => v.pollId))

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-h2 text-[#0F172A]">Active Polls</h1>
        <p className="text-small text-[#475569] mt-1">
          {activePolls.length} poll{activePolls.length !== 1 ? 's' : ''} available to vote
        </p>
      </div>

      {activePolls.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-12 text-center">
          <p className="text-h3 text-[#0F172A]">No active polls</p>
          <p className="text-small text-[#94A3B8] mt-2">Check back later for new polls</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activePolls.map((poll) => (
            <PollCard key={poll.id} poll={poll} hasVoted={votedPollIds.has(poll.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
```

---

## Next Phase

→ Proceed to `phases/phase-06.md` — Voting Engine
