'use server'

import { db } from '@/db'
import { votes, voteItems, polls } from '@/db/schema'
import { auth } from '@/lib/auth'
import { castVoteSchema } from '@/lib/validations'
import { eq, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

type CastVoteResult =
  | { success: true }
  | { success: false; error: string }

export async function castVote(formData: unknown): Promise<CastVoteResult> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return { success: false, error: 'You must be signed in to vote' }
  if (!session.user.emailVerified) return { success: false, error: 'Please verify your email before voting' }

  const parsed = castVoteSchema.safeParse(formData)
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0]
    return { success: false, error: first ?? 'Invalid vote data' }
  }

  const { pollId, selections } = parsed.data

  // Verify poll exists, is active, and endAt has not passed
  const [poll] = await db
    .select({ status: polls.status, endAt: polls.endAt })
    .from(polls)
    .where(eq(polls.id, pollId))

  if (!poll) return { success: false, error: 'Poll not found' }
  if (poll.status !== 'active') return { success: false, error: 'This poll is not accepting votes' }
  if (poll.endAt <= new Date()) return { success: false, error: 'Voting has closed for this poll' }

  // Double-vote prevention (application-level — DB unique constraint is the hard stop)
  const [existing] = await db
    .select({ id: votes.id })
    .from(votes)
    .where(and(eq(votes.pollId, pollId), eq(votes.userId, session.user.id)))

  if (existing) return { success: false, error: 'You have already voted in this poll' }

  try {
    await db.transaction(async (tx) => {
      const [newVote] = await tx
        .insert(votes)
        .values({ pollId, userId: session.user.id })
        .returning()

      await tx.insert(voteItems).values(
        selections.map((sel) => ({
          voteId:   newVote.id,
          optionId: sel.optionId,
          rank:     sel.rank   ?? null,
          rating:   sel.rating ?? null,
        }))
      )
    })
  } catch (err: unknown) {
    // Catch unique constraint violation (user raced to double-vote)
    if (err && typeof err === 'object' && 'code' in err && err.code === '23505') {
      return { success: false, error: 'You have already voted in this poll' }
    }
    return { success: false, error: 'Failed to submit vote. Please try again.' }
  }

  revalidatePath(`/polls/${pollId}`)
  return { success: true }
}
