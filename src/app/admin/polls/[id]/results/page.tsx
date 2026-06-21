import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/db'
import { polls, pollOptions, votes, voteItems, user } from '@/db/schema'
import { eq, count, and, isNotNull, sql } from 'drizzle-orm'
import { ArrowLeft, Users, BarChart3, Clock } from 'lucide-react'
import { ResultsCharts, type ResultItem } from '@/components/charts/results-charts'
import { CopyLinkButton } from '@/components/shared/copy-link-button'
import { ExportDropdown } from '@/components/shared/export-dropdown'

function formatDatetime(date: Date) {
  return date.toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default async function AdminResultsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [poll] = await db.select().from(polls).where(eq(polls.id, id))
  if (!poll) notFound()

  // If not yet revealed, show a holding page
  if (poll.status !== 'revealed') {
    return (
      <div className="p-8 max-w-2xl">
        <Link
          href={`/admin/polls/${id}`}
          className="inline-flex items-center gap-2 text-small text-[#475569] hover:text-[#0F172A] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to poll
        </Link>
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-10 text-center">
          <div className="w-12 h-12 bg-[#FEF3C7] rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6 text-[#D97706]" />
          </div>
          <h2 className="text-h3 text-[#D97706] mb-2">Results not yet available</h2>
          <p className="text-small text-[#92400E]">
            {poll.status === 'active'
              ? 'This poll is still open for voting.'
              : poll.status === 'ended'
                ? 'Voting has closed. Results will be revealed automatically by Inngest.'
                : 'This poll is in draft status.'}
          </p>
        </div>
      </div>
    )
  }

  // ─── Fetch data ────────────────────────────────────────────────────────────

  const [options, [{ totalVotes }], [{ totalVoters }]] = await Promise.all([
    db.select().from(pollOptions).where(eq(pollOptions.pollId, id)).orderBy(pollOptions.position),
    db.select({ totalVotes: count() }).from(votes).where(eq(votes.pollId, id)),
    db.select({ totalVoters: count() }).from(user).where(eq(user.role, 'voter')),
  ])

  const total  = Number(totalVotes)
  const voters = Number(totalVoters)

  // ─── Build results based on poll type ─────────────────────────────────────

  let results: ResultItem[] = []

  if (poll.type === 'ranked') {
    const N = options.length

    // All (optionId, rank, count) rows
    const rankRows = await db
      .select({
        optionId: voteItems.optionId,
        rank:     voteItems.rank,
        n:        count(),
      })
      .from(voteItems)
      .innerJoin(votes, eq(voteItems.voteId, votes.id))
      .where(and(eq(votes.pollId, id), isNotNull(voteItems.rank)))
      .groupBy(voteItems.optionId, voteItems.rank)

    // Borda score: rank-1 gets (N - rank) points
    const scoreMap    = new Map<string, number>()
    const firstPlaceMap = new Map<string, number>()
    for (const row of rankRows) {
      if (row.rank == null) continue
      const borda = (N - row.rank) * Number(row.n)
      scoreMap.set(row.optionId, (scoreMap.get(row.optionId) ?? 0) + borda)
      if (row.rank === 1) firstPlaceMap.set(row.optionId, Number(row.n))
    }

    const maxScore = Math.max(...options.map((o) => scoreMap.get(o.id) ?? 0), 1)
    results = options.map((o) => {
      const score           = scoreMap.get(o.id) ?? 0
      const firstPlaceVotes = firstPlaceMap.get(o.id) ?? 0
      return {
        id:               o.id,
        text:             o.text,
        count:            firstPlaceVotes,
        percentage:       Math.round((score / maxScore) * 100),
        score,
        firstPlaceVotes,
      }
    })

  } else if (poll.type === 'rating') {
    const ratingRows = await db
      .select({
        optionId:  voteItems.optionId,
        avgRating: sql<number>`AVG(${voteItems.rating})`,
        n:         count(),
      })
      .from(voteItems)
      .innerJoin(votes, eq(voteItems.voteId, votes.id))
      .where(and(eq(votes.pollId, id), isNotNull(voteItems.rating)))
      .groupBy(voteItems.optionId)

    const ratingMap = new Map(
      ratingRows.map((r) => [r.optionId, { avg: Number(r.avgRating), n: Number(r.n) }])
    )

    results = options.map((o) => {
      const rd  = ratingMap.get(o.id)
      const avg = rd ? rd.avg : 0
      return {
        id:         o.id,
        text:       o.text,
        count:      rd?.n ?? 0,
        percentage: Math.round((avg / 5) * 100),
        avgRating:  avg,
      }
    })

  } else {
    // Single, multiple, yesno — standard vote counts
    const optionCounts = await db
      .select({ optionId: voteItems.optionId, n: count() })
      .from(voteItems)
      .innerJoin(votes, eq(voteItems.voteId, votes.id))
      .where(eq(votes.pollId, id))
      .groupBy(voteItems.optionId)

    const countMap = new Map(optionCounts.map((r) => [r.optionId, Number(r.n)]))
    results = options.map((o) => {
      const n = countMap.get(o.id) ?? 0
      return {
        id:         o.id,
        text:       o.text,
        count:      n,
        percentage: total > 0 ? Math.round((n / total) * 100) : 0,
      }
    })
  }

  const turnoutPct = voters > 0 ? ((total / voters) * 100).toFixed(1) : '—'

  return (
    <div>
      {/* Page header */}
      <div className="bg-white border-b border-[#E2E8F0] px-8 py-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-4">
            <Link
              href={`/admin/polls/${id}`}
              className="mt-0.5 w-8 h-8 flex items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-h2 text-[#0F172A]">{poll.title}</h1>
                <span className="text-label px-2.5 py-0.5 rounded-full bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]">
                  Results Live
                </span>
              </div>
              <p className="text-small text-[#475569] mt-0.5">
                Ended {formatDatetime(poll.endAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <CopyLinkButton slug={poll.slug} variant="button" />
            <ExportDropdown pollId={id} />
          </div>
        </div>
      </div>

      <div className="p-8 max-w-4xl space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <p className="text-label text-[#94A3B8] flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" /> Total votes
            </p>
            <p className="text-h2 text-[#0F172A] mt-1 font-semibold">{total.toLocaleString()}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <p className="text-label text-[#94A3B8] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Registered voters
            </p>
            <p className="text-h2 text-[#0F172A] mt-1 font-semibold">{voters.toLocaleString()}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <p className="text-label text-[#94A3B8]">Turnout</p>
            <p className="text-h2 text-[#0F172A] mt-1 font-semibold">
              {turnoutPct}{turnoutPct !== '—' ? '%' : ''}
            </p>
          </div>
        </div>

        {/* Charts */}
        <ResultsCharts results={results} pollType={poll.type} />
      </div>
    </div>
  )
}
