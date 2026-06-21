import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { polls, votes, voteItems, pollOptions } from '@/db/schema'
import { eq, count, desc } from 'drizzle-orm'

export async function GET(_request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Get all votes by this user
  const userVotes = await db
    .select({
      voteId: votes.id,
      pollId: votes.pollId,
      votedAt: votes.createdAt,
    })
    .from(votes)
    .where(eq(votes.userId, session.user.id))
    .orderBy(desc(votes.createdAt))

  if (userVotes.length === 0) return NextResponse.json([])

  const pollIds = [...new Set(userVotes.map((v) => v.pollId))]
  const voteIds = userVotes.map((v) => v.voteId)

  // Fetch polls
  const pollMap = new Map<string, typeof polls.$inferSelect>()
  for (const pollId of pollIds) {
    const [p] = await db.select().from(polls).where(eq(polls.id, pollId))
    if (p) pollMap.set(pollId, p)
  }

  // Fetch vote items for all user votes
  const allVoteItems: Array<{
    voteId: string
    optionId: string
    optionText: string
    rank: number | null
    rating: number | null
  }> = []

  for (const voteId of voteIds) {
    const items = await db
      .select({
        voteId: voteItems.voteId,
        optionId: voteItems.optionId,
        rank: voteItems.rank,
        rating: voteItems.rating,
        optionText: pollOptions.text,
      })
      .from(voteItems)
      .innerJoin(pollOptions, eq(voteItems.optionId, pollOptions.id))
      .where(eq(voteItems.voteId, voteId))
    allVoteItems.push(...items)
  }

  const voteItemsByVote = new Map<string, typeof allVoteItems>()
  for (const item of allVoteItems) {
    if (!voteItemsByVote.has(item.voteId)) voteItemsByVote.set(item.voteId, [])
    voteItemsByVote.get(item.voteId)!.push(item)
  }

  // For revealed polls, compute results
  const resultsByPoll = new Map<string, Array<{
    optionId: string; optionText: string;
    voteCount: number; percentage: number;
  }>>()

  for (const pollId of pollIds) {
    const p = pollMap.get(pollId)
    if (!p || p.status !== 'revealed') continue

    const [{ n: total }] = await db
      .select({ n: count() })
      .from(votes)
      .where(eq(votes.pollId, pollId))

    const optionCounts = await db
      .select({
        optionId: voteItems.optionId,
        optionText: pollOptions.text,
        n: count(),
      })
      .from(voteItems)
      .innerJoin(pollOptions, eq(voteItems.optionId, pollOptions.id))
      .where(eq(pollOptions.pollId, pollId))
      .groupBy(voteItems.optionId, pollOptions.text)

    const totalNum = Number(total) || 1
    resultsByPoll.set(
      pollId,
      optionCounts.map((r) => ({
        optionId: r.optionId,
        optionText: r.optionText,
        voteCount: Number(r.n),
        percentage: Math.round((Number(r.n) / totalNum) * 100),
      }))
    )
  }

  const result = userVotes.map((v) => {
    const poll = pollMap.get(v.pollId)
    const items = voteItemsByVote.get(v.voteId) ?? []
    const pollResults = resultsByPoll.get(v.pollId)
    const yourChoiceIds = new Set(items.map((i) => i.optionId))

    return {
      voteId: v.voteId,
      pollId: v.pollId,
      pollTitle: poll?.title ?? 'Unknown poll',
      pollStatus: (poll?.status ?? 'ended') as 'active' | 'ended' | 'revealed',
      pollType: poll?.type ?? 'single',
      pollSlug: poll?.slug ?? '',
      votedAt: v.votedAt.toISOString(),
      yourChoices: items.map((i) => i.optionText),
      results: pollResults
        ? pollResults.map((r) => ({
            ...r,
            isYourChoice: yourChoiceIds.has(r.optionId),
          }))
        : undefined,
    }
  })

  return NextResponse.json(result)
}
