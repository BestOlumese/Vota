import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { polls, pollOptions, votes, voteItems } from '@/db/schema'
import { eq, count, and } from 'drizzle-orm'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const [poll] = await db.select().from(polls).where(eq(polls.id, id))
  if (!poll) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Non-admins cannot see draft polls
  if (poll.status === 'draft' && session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const [options, totalVotesResult, myVoteRows] = await Promise.all([
    db.select().from(pollOptions).where(eq(pollOptions.pollId, id)).orderBy(pollOptions.position),
    db.select({ n: count() }).from(votes).where(eq(votes.pollId, id)),
    db.select({ voteId: votes.id }).from(votes)
      .where(and(eq(votes.pollId, id), eq(votes.userId, session.user.id))),
  ])

  const hasVoted = myVoteRows.length > 0
  const totalVotes = Number(totalVotesResult[0]?.n ?? 0)

  // User's selected option IDs
  let userSelections: string[] = []
  if (hasVoted) {
    const items = await db
      .select({ optionId: voteItems.optionId })
      .from(voteItems)
      .where(eq(voteItems.voteId, myVoteRows[0].voteId))
    userSelections = items.map((r) => r.optionId)
  }

  // Per-option vote counts — only expose when revealed
  let optionsOut: Array<{
    id: string; text: string; position: number;
    voteCount?: number; percentage?: number;
  }> = options.map((o) => ({ id: o.id, text: o.text, position: o.position }))

  if (poll.status === 'revealed') {
    const optionCounts = await db
      .select({ optionId: voteItems.optionId, n: count() })
      .from(voteItems)
      .groupBy(voteItems.optionId)
    const countMap = new Map(optionCounts.map((r) => [r.optionId, Number(r.n)]))
    const divisor = totalVotes || 1
    optionsOut = options.map((o) => {
      const vc = countMap.get(o.id) ?? 0
      return {
        id: o.id,
        text: o.text,
        position: o.position,
        voteCount: vc,
        percentage: Math.round((vc / divisor) * 100),
      }
    })
  }

  return NextResponse.json({
    id: poll.id,
    title: poll.title,
    description: poll.description,
    type: poll.type,
    status: poll.status,
    slug: poll.slug,
    startAt: poll.startAt.toISOString(),
    endAt: poll.endAt.toISOString(),
    options: optionsOut,
    totalVotes,
    hasVoted,
    userSelections,
  })
}
