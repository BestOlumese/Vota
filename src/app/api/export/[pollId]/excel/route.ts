import { db } from '@/db'
import { polls, pollOptions, votes, voteItems, user } from '@/db/schema'
import { auth } from '@/lib/auth'
import { eq, count, desc } from 'drizzle-orm'
import { headers } from 'next/headers'
import * as XLSX from 'xlsx'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pollId: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || (session.user as { role?: string }).role !== 'admin') {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { pollId } = await params
  const [poll] = await db.select().from(polls).where(eq(polls.id, pollId))
  if (!poll || poll.status !== 'revealed') {
    return Response.json({ error: 'Not available' }, { status: 404 })
  }

  const options = await db
    .select()
    .from(pollOptions)
    .where(eq(pollOptions.pollId, pollId))
    .orderBy(pollOptions.position)

  const [{ total }] = await db
    .select({ total: count() })
    .from(votes)
    .where(eq(votes.pollId, pollId))

  const optionCounts = await db
    .select({ optionId: voteItems.optionId, n: count() })
    .from(voteItems)
    .innerJoin(votes, eq(voteItems.voteId, votes.id))
    .where(eq(votes.pollId, pollId))
    .groupBy(voteItems.optionId)

  const totalNum = Number(total) || 1
  const countMap = new Map(optionCounts.map((r) => [r.optionId, Number(r.n)]))

  // Raw votes with voter info
  const rawVotes = await db
    .select({
      voterName:  user.name,
      voterEmail: user.email,
      optionText: pollOptions.text,
      rank:       voteItems.rank,
      rating:     voteItems.rating,
      votedAt:    votes.createdAt,
    })
    .from(votes)
    .innerJoin(user,        eq(votes.userId,       user.id))
    .innerJoin(voteItems,   eq(voteItems.voteId,   votes.id))
    .innerJoin(pollOptions, eq(voteItems.optionId, pollOptions.id))
    .where(eq(votes.pollId, pollId))
    .orderBy(desc(votes.createdAt))

  const wb = XLSX.utils.book_new()

  // ─── Sheet 1: Summary ──────────────────────────────────────────────────────

  const typeLabel: Record<string, string> = {
    single: 'Single Choice', multiple: 'Multiple Choice',
    ranked: 'Ranked Choice', yesno: 'Yes / No', rating: 'Rating',
  }

  const summaryRows: (string | number)[][] = [
    ['Vota Poll Results Report'],
    [],
    ['Poll Title',   poll.title],
    ['Poll Type',    typeLabel[poll.type] ?? poll.type],
    ['Status',       'Results Live'],
    ['Start Date',   poll.startAt.toLocaleString('en-GB')],
    ['End Date',     poll.endAt.toLocaleString('en-GB')],
    ['Total Votes',  Number(total)],
    ['Generated At', new Date().toLocaleString('en-GB')],
    [],
    ['Option', 'Votes', 'Percentage'],
    ...options
      .map((opt) => {
        const n   = countMap.get(opt.id) ?? 0
        const pct = Math.round((n / totalNum) * 100)
        return [opt.text, n, `${pct}%`]
      })
      .sort((a, b) => (b[1] as number) - (a[1] as number)),
  ]

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows)

  // Style summary header row (row index 10 = "Option, Votes, Percentage")
  wsSummary['!cols'] = [{ wch: 40 }, { wch: 12 }, { wch: 14 }]

  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary')

  // ─── Sheet 2: Raw Votes ────────────────────────────────────────────────────

  const hasRank   = poll.type === 'ranked'
  const hasRating = poll.type === 'rating'

  const rawHeaders = [
    'Voter Name',
    'Voter Email',
    'Option',
    ...(hasRank   ? ['Rank']   : []),
    ...(hasRating ? ['Rating'] : []),
    'Voted At',
  ]

  const rawRows = rawVotes.map((r) => [
    r.voterName,
    r.voterEmail,
    r.optionText,
    ...(hasRank   ? [r.rank ?? '']   : []),
    ...(hasRating ? [r.rating ?? ''] : []),
    r.votedAt.toLocaleString('en-GB'),
  ])

  const wsRaw = XLSX.utils.aoa_to_sheet([rawHeaders, ...rawRows])
  wsRaw['!cols'] = [
    { wch: 28 }, { wch: 32 }, { wch: 30 },
    ...(hasRank || hasRating ? [{ wch: 10 }] : []),
    { wch: 22 },
  ]

  XLSX.utils.book_append_sheet(wb, wsRaw, 'Raw Votes')

  const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new Response(excelBuffer, {
    headers: {
      'Content-Type':        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="vota-${poll.slug}-results.xlsx"`,
    },
  })
}
