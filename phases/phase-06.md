# Phase 06 — Voting Engine
## Vota Voting Platform

> **Prerequisite:** Phase 05 complete. Voter dashboard shows polls.
> **References:** `features/voting-engine.md`, `concerns/security-auth.md`

---

## Objective

Implement the core voting mechanism for all 5 poll types. Enforce one-vote-per-user at both the application and database level. Voters can see their own vote after casting. Results remain hidden until the poll is revealed.

---

## Checklist

- [ ] Cast vote Server Action with Zod validation
- [ ] Double-vote prevention (DB unique constraint + app check)
- [ ] Vote page for each poll type (different UI per type)
- [ ] Single choice — radio buttons
- [ ] Multiple choice — checkboxes
- [ ] Ranked — drag-to-rank interface
- [ ] Yes/No — two big buttons
- [ ] Rating — star selector per option
- [ ] Post-vote confirmation page showing voter's own selection
- [ ] Vote cannot be changed after submission

---

## Step 1 — Cast Vote Server Action

```typescript
// src/app/(voter)/polls/[id]/vote/actions.ts
'use server'

import { db } from '@/db'
import { votes, voteItems, polls } from '@/db/schema'
import { auth } from '@/lib/auth'
import { castVoteSchema } from '@/lib/validations'
import { eq, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export async function castVote(formData: unknown) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error('Unauthorized')
  if (!session.user.emailVerified) throw new Error('Email not verified')

  const parsed = castVoteSchema.safeParse(formData)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const { pollId, selections } = parsed.data

  // Verify poll is active
  const [poll] = await db
    .select({ status: polls.status, type: polls.type })
    .from(polls)
    .where(eq(polls.id, pollId))

  if (!poll) return { error: { _root: ['Poll not found'] } }
  if (poll.status !== 'active') return { error: { _root: ['This poll is not accepting votes'] } }

  // Check: has this user already voted? (double-vote check)
  const existingVote = await db
    .select({ id: votes.id })
    .from(votes)
    .where(and(eq(votes.pollId, pollId), eq(votes.userId, session.user.id)))

  if (existingVote.length > 0) {
    return { error: { _root: ['You have already voted in this poll'] } }
  }

  // Insert vote + vote items in a transaction
  await db.transaction(async (tx) => {
    const [newVote] = await tx
      .insert(votes)
      .values({ pollId, userId: session.user.id })
      .returning()

    await tx.insert(voteItems).values(
      selections.map((sel) => ({
        voteId: newVote.id,
        optionId: sel.optionId,
        rank: sel.rank ?? null,
        rating: sel.rating ?? null,
      }))
    )
  })

  revalidatePath(`/polls/${pollId}`)
  redirect(`/polls/${pollId}?voted=true`)
}
```

---

## Step 2 — Poll Vote Page (Type-Aware)

```tsx
// src/app/(voter)/polls/[id]/vote/page.tsx
import { db } from '@/db'
import { polls, pollOptions, votes } from '@/db/schema'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { eq, and } from 'drizzle-orm'
import { redirect, notFound } from 'next/navigation'
import { SingleChoiceVote } from '@/components/voter/vote-types/single-choice'
import { MultipleChoiceVote } from '@/components/voter/vote-types/multiple-choice'
import { RankedVote } from '@/components/voter/vote-types/ranked'
import { YesNoVote } from '@/components/voter/vote-types/yes-no'
import { RatingVote } from '@/components/voter/vote-types/rating'

export default async function VotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth.api.getSession({ headers: await headers() })

  const [poll] = await db.select().from(polls).where(eq(polls.id, id))
  if (!poll) notFound()
  if (poll.status !== 'active') redirect(`/polls/${id}`)

  // Check already voted
  const [existing] = await db
    .select()
    .from(votes)
    .where(and(eq(votes.pollId, id), eq(votes.userId, session!.user.id)))

  if (existing) redirect(`/polls/${id}?voted=true`)

  const options = await db
    .select()
    .from(pollOptions)
    .where(eq(pollOptions.pollId, id))
    .orderBy(pollOptions.position)

  const voteComponents = {
    single:   <SingleChoiceVote poll={poll} options={options} />,
    multiple: <MultipleChoiceVote poll={poll} options={options} />,
    ranked:   <RankedVote poll={poll} options={options} />,
    yesno:    <YesNoVote poll={poll} />,
    rating:   <RatingVote poll={poll} options={options} />,
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-h2 text-[#0F172A]">{poll.title}</h1>
        {poll.description && <p className="text-body text-[#475569] mt-2">{poll.description}</p>}
      </div>
      {voteComponents[poll.type]}
    </div>
  )
}
```

---

## Step 3 — Yes/No Vote Component (Simplest Example)

```tsx
// src/components/voter/vote-types/yes-no.tsx
'use client'
import { useState } from 'react'
import { castVote } from '@/app/(voter)/polls/[id]/vote/actions'
import type { Poll } from '@/types'

export function YesNoVote({ poll }: { poll: Poll }) {
  const [selected, setSelected] = useState<'yes' | 'no' | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const YES_OPTION_ID = poll.options?.[0]?.id
  const NO_OPTION_ID = poll.options?.[1]?.id

  const handleSubmit = async () => {
    if (!selected) return
    setIsLoading(true)
    const optionId = selected === 'yes' ? YES_OPTION_ID : NO_OPTION_ID
    const result = await castVote({ pollId: poll.id, selections: [{ optionId }] })
    if (result?.error) {
      setError(Object.values(result.error).flat()[0] as string)
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {(['yes', 'no'] as const).map((choice) => (
          <button
            key={choice}
            onClick={() => setSelected(choice)}
            className={`h-20 rounded-xl font-medium text-h3 transition-all border-2 ${
              selected === choice
                ? choice === 'yes'
                  ? 'border-[#16A34A] bg-[#F0FDF4] text-[#15803D]'
                  : 'border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            {choice === 'yes' ? '👍 Yes' : '👎 No'}
          </button>
        ))}
      </div>
      {error && <p className="text-small text-[#DC2626]">{error}</p>}
      <button
        onClick={handleSubmit}
        disabled={!selected || isLoading}
        className="w-full h-11 bg-[#2563EB] text-white font-medium rounded-md hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors"
      >
        {isLoading ? 'Submitting...' : 'Submit Vote'}
      </button>
      <p className="text-caption text-[#94A3B8] text-center">
        Your vote is final and cannot be changed.
      </p>
    </div>
  )
}
```

---

## Critical Rules for Voting Engine

1. **Always verify `poll.status === 'active'`** before accepting votes
2. **Always check for existing vote** in the Server Action (not just proxy.ts)
3. **Use a transaction** when inserting vote + vote items together
4. **Never show results** from the vote query to the voter — only their own selections
5. **The unique constraint** on `votes(userId, pollId)` is the final line of defense

---

## Next Phase

→ Proceed to `phases/phase-07.md` — Poll Lifecycle & Auto-Reveal (Inngest)
