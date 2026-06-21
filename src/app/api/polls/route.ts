import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { polls, votes } from '@/db/schema'
import { eq, count, ne, and, or, ilike, asc, desc } from 'drizzle-orm'

const PAGE_SIZE = 12

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = request.nextUrl
  const statusFilter = searchParams.get('status')
  const query        = searchParams.get('q')
  const sort         = searchParams.get('sort') ?? 'ending-soonest'
  const page         = Math.max(1, parseInt(searchParams.get('page') ?? '1'))

  const validStatuses = ['active', 'ended', 'revealed'] as const
  type ValidStatus = typeof validStatuses[number]
  const isValidStatus = (s: string): s is ValidStatus =>
    validStatuses.includes(s as ValidStatus)

  const conditions = [ne(polls.status, 'draft' as never)]

  if (statusFilter && isValidStatus(statusFilter)) {
    conditions.push(eq(polls.status, statusFilter as never))
  }

  if (query) {
    conditions.push(
      or(
        ilike(polls.title, `%${query}%`),
        ilike(polls.description, `%${query}%`)
      ) as never
    )
  }

  const where = and(...conditions)

  // Total count for pagination
  const [{ total }] = await db.select({ total: count() }).from(polls).where(where)

  // Order
  const orderExpr =
    sort === 'newest' ? desc(polls.endAt) :
    sort === 'oldest' ? asc(polls.endAt)  :
    asc(polls.endAt) // ending-soonest default

  const pollList = await db
    .select()
    .from(polls)
    .where(where)
    .orderBy(orderExpr)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE)

  // Vote counts for returned polls only
  const pollIds = pollList.map((p) => p.id)
  const voteCounts = pollIds.length
    ? await db
        .select({ pollId: votes.pollId, n: count() })
        .from(votes)
        .groupBy(votes.pollId)
    : []
  const voteCountMap = new Map(voteCounts.map((v) => [v.pollId, Number(v.n)]))

  // Which polls has this user voted on?
  const userVotes = await db
    .select({ pollId: votes.pollId })
    .from(votes)
    .where(eq(votes.userId, session.user.id))
  const votedSet = new Set(userVotes.map((v) => v.pollId))

  const now = new Date()

  const data = pollList.map((p) => {
    const effectiveStatus =
      p.status === 'active' && p.endAt <= now ? 'ended' : p.status
    return {
      id:          p.id,
      title:       p.title,
      description: p.description,
      type:        p.type,
      status:      effectiveStatus,
      slug:        p.slug,
      startAt:     p.startAt.toISOString(),
      endAt:       p.endAt.toISOString(),
      voteCount:   voteCountMap.get(p.id) ?? 0,
      hasVoted:    votedSet.has(p.id),
    }
  })

  return NextResponse.json({
    data,
    total:      Number(total),
    page,
    pageSize:   PAGE_SIZE,
    totalPages: Math.ceil(Number(total) / PAGE_SIZE),
  })
}
