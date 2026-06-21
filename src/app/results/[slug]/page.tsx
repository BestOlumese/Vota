import { db } from '@/db'
import { polls, pollOptions, votes, voteItems } from '@/db/schema'
import { eq, count, and, isNotNull, sql } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { BarChart3, Users, Calendar } from 'lucide-react'
import { ResultsCharts, type ResultItem } from '@/components/charts/results-charts'
import { ShareButton } from '@/components/shared/share-button'

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const [poll] = await db.select().from(polls).where(eq(polls.slug, slug))
  if (!poll || poll.status !== 'revealed') return { title: 'Results Not Found — Empowerment Gospel International' }

  return {
    title:       `${poll.title} — EGI Results`,
    description: `View the official results of: ${poll.title}`,
    openGraph: {
      title:       `${poll.title} — EGI Poll Results`,
      description: `${poll.title} · Official results from Empowerment Gospel International`,
      type:        'website',
    },
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(date: Date) {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function PublicResultsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const [poll] = await db.select().from(polls).where(eq(polls.slug, slug))
  if (!poll || poll.status !== 'revealed') notFound()

  const options = await db
    .select()
    .from(pollOptions)
    .where(eq(pollOptions.pollId, poll.id))
    .orderBy(pollOptions.position)

  const [{ total }] = await db
    .select({ total: count() })
    .from(votes)
    .where(eq(votes.pollId, poll.id))

  const totalNum = Number(total)

  // ─── Build results by poll type (mirrors admin results page) ──────────────

  let results: ResultItem[] = []

  if (poll.type === 'ranked') {
    const N = options.length
    const rankRows = await db
      .select({
        optionId: voteItems.optionId,
        rank:     voteItems.rank,
        n:        count(),
      })
      .from(voteItems)
      .innerJoin(votes, eq(voteItems.voteId, votes.id))
      .where(and(eq(votes.pollId, poll.id), isNotNull(voteItems.rank)))
      .groupBy(voteItems.optionId, voteItems.rank)

    const scoreMap     = new Map<string, number>()
    const firstPlaceMap = new Map<string, number>()
    for (const row of rankRows) {
      if (row.rank == null) continue
      const borda = (N - row.rank) * Number(row.n)
      scoreMap.set(row.optionId, (scoreMap.get(row.optionId) ?? 0) + borda)
      if (row.rank === 1) firstPlaceMap.set(row.optionId, Number(row.n))
    }

    const maxScore = Math.max(...options.map((o) => scoreMap.get(o.id) ?? 0), 1)
    results = options.map((o) => ({
      id:               o.id,
      text:             o.text,
      count:            firstPlaceMap.get(o.id) ?? 0,
      percentage:       Math.round(((scoreMap.get(o.id) ?? 0) / maxScore) * 100),
      score:            scoreMap.get(o.id) ?? 0,
      firstPlaceVotes:  firstPlaceMap.get(o.id) ?? 0,
    }))

  } else if (poll.type === 'rating') {
    const ratingRows = await db
      .select({
        optionId:  voteItems.optionId,
        avgRating: sql<number>`AVG(${voteItems.rating})`,
        n:         count(),
      })
      .from(voteItems)
      .innerJoin(votes, eq(voteItems.voteId, votes.id))
      .where(and(eq(votes.pollId, poll.id), isNotNull(voteItems.rating)))
      .groupBy(voteItems.optionId)

    const ratingMap = new Map(
      ratingRows.map((r) => [r.optionId, { avg: Number(r.avgRating), n: Number(r.n) }])
    )
    results = options.map((o) => {
      const rd  = ratingMap.get(o.id)
      const avg = rd?.avg ?? 0
      return {
        id:         o.id,
        text:       o.text,
        count:      rd?.n ?? 0,
        percentage: Math.round((avg / 5) * 100),
        avgRating:  avg,
      }
    })

  } else {
    // single, multiple, yesno
    const optionCounts = await db
      .select({ optionId: voteItems.optionId, n: count() })
      .from(voteItems)
      .innerJoin(votes, eq(voteItems.voteId, votes.id))
      .where(eq(votes.pollId, poll.id))
      .groupBy(voteItems.optionId)

    const countMap = new Map(optionCounts.map((r) => [r.optionId, Number(r.n)]))
    results = options.map((o) => {
      const n = countMap.get(o.id) ?? 0
      return {
        id:         o.id,
        text:       o.text,
        count:      n,
        percentage: totalNum > 0 ? Math.round((n / totalNum) * 100) : 0,
      }
    })
  }

  const TYPE_LABEL: Record<string, string> = {
    single: 'Single Choice', multiple: 'Multiple Choice',
    ranked: 'Ranked Choice', yesno: 'Yes / No', rating: 'Rating',
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Public top bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="font-semibold text-[20px] text-[#0F2B5B] tracking-tight">
            Vota
          </Link>
          <ShareButton />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Poll header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD] rounded-full text-label px-3 py-1">
              Results Live
            </span>
            <span className="text-label px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569]">
              {TYPE_LABEL[poll.type] ?? poll.type}
            </span>
          </div>

          <h1 className="text-h1 text-[#0F172A] leading-tight">{poll.title}</h1>

          {poll.description && (
            <p className="text-body text-[#475569] mt-2 leading-relaxed">{poll.description}</p>
          )}

          {/* Stats strip */}
          <div className="flex flex-wrap gap-5 mt-4">
            <div className="flex items-center gap-1.5 text-small text-[#475569]">
              <BarChart3 className="w-4 h-4 text-[#2563EB]" />
              <span className="font-semibold text-[#0F172A]">{totalNum.toLocaleString()}</span> votes cast
            </div>
            <div className="flex items-center gap-1.5 text-small text-[#475569]">
              <Users className="w-4 h-4 text-[#94A3B8]" />
              {options.length} option{options.length !== 1 ? 's' : ''}
            </div>
            <div className="flex items-center gap-1.5 text-small text-[#475569]">
              <Calendar className="w-4 h-4 text-[#94A3B8]" />
              Ended {formatDate(poll.endAt)}
            </div>
          </div>
        </div>

        {/* Charts */}
        <ResultsCharts results={results} pollType={poll.type} />

        {/* Footer note */}
        <p className="text-caption text-[#94A3B8] text-center mt-10">
          Powered by{' '}
          <Link href="/" className="text-[#0F2B5B] hover:underline font-medium">
            Vota
          </Link>{' '}
          · Results are final
        </p>
      </main>
    </div>
  )
}
