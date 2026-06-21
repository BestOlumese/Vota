import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { polls, pollOptions, votes, voteItems } from '@/db/schema'
import { eq, count, and } from 'drizzle-orm'
import { ArrowLeft, Calendar, Users, CheckCircle2, BarChart3, ChevronRight, Clock } from 'lucide-react'
import { ShareButton } from '@/components/voter/share-button'
import { AnimatedResultBars } from '@/components/voter/animated-result-bars'
import { PollCountdown } from '@/components/voter/poll-countdown'

const TYPE_LABEL: Record<string, string> = {
  single:   'Single Choice',
  multiple: 'Multiple Choice',
  ranked:   'Ranked Choice',
  yesno:    'Yes / No',
  rating:   'Rating (1–5)',
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  active:   { label: 'Active',       className: 'bg-[#22C55E]/20 text-[#86EFAC] border-[#22C55E]/30' },
  ended:    { label: 'Ended',        className: 'bg-white/10 text-white/70 border-white/20' },
  revealed: { label: 'Results Live', className: 'bg-[#F59E0B]/20 text-[#FCD34D] border-[#F59E0B]/30' },
}

function formatDate(date: Date) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatDatetime(date: Date) {
  return date.toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default async function PollDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/login')

  const [poll] = await db.select().from(polls).where(eq(polls.id, id))
  if (!poll || poll.status === 'draft') notFound()

  const options = await db
    .select()
    .from(pollOptions)
    .where(eq(pollOptions.pollId, id))
    .orderBy(pollOptions.position)

  const [{ totalVotes }] = await db
    .select({ totalVotes: count() })
    .from(votes)
    .where(eq(votes.pollId, id))

  const [myVoteRow] = await db
    .select({ voteId: votes.id })
    .from(votes)
    .where(and(eq(votes.pollId, id), eq(votes.userId, session.user.id)))

  const hasVoted = !!myVoteRow

  let userSelectionIds = new Set<string>()
  if (hasVoted) {
    const items = await db
      .select({ optionId: voteItems.optionId })
      .from(voteItems)
      .where(eq(voteItems.voteId, myVoteRow.voteId))
    userSelectionIds = new Set(items.map((r) => r.optionId))
  }

  const countMap = new Map<string, number>()
  if (poll.status === 'revealed') {
    const optionCounts = await db
      .select({ optionId: voteItems.optionId, n: count() })
      .from(voteItems)
      .groupBy(voteItems.optionId)
    for (const r of optionCounts) countMap.set(r.optionId, Number(r.n))
  }

  const total      = Number(totalVotes)
  const divisor    = total || 1
  const now        = new Date()
  const endAtPassed = poll.endAt <= now
  const isActive   = poll.status === 'active' && !endAtPassed
  const isEnded    = poll.status === 'ended' || (poll.status === 'active' && endAtPassed)
  const isRevealed = poll.status === 'revealed'

  const effectiveStatus = isRevealed ? 'revealed' : isEnded ? 'ended' : 'active'
  const badge = STATUS_BADGE[effectiveStatus]

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/polls/${id}`

  const resultOptions = options.map((opt) => {
    const vc  = countMap.get(opt.id) ?? 0
    const pct = Math.round((vc / divisor) * 100)
    return { id: opt.id, text: opt.text, voteCount: vc, percentage: pct, isUserChoice: userSelectionIds.has(opt.id) }
  })

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── Navy cover header ─────────────────────────────────── */}
      <div className="bg-[#0F2B5B]">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 py-8">
          {/* Top row: back + share */}
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/polls"
              className="inline-flex items-center gap-1.5 text-small text-white/70 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to polls
            </Link>
            <ShareButton url={shareUrl} />
          </div>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className={`text-caption font-medium px-2.5 py-0.5 rounded-full border ${badge.className}`}>
              {badge.label}
            </span>
            <span className="text-caption font-medium px-2.5 py-0.5 rounded-full bg-white/10 text-white/70 border border-white/20">
              {TYPE_LABEL[poll.type] ?? poll.type}
            </span>
          </div>

          {/* Title + description */}
          <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
            {poll.title}
          </h1>
          {poll.description && (
            <p className="text-body text-white/70 mt-2 leading-relaxed max-w-2xl">
              {poll.description}
            </p>
          )}

          {/* Stats bar */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-6 pt-5 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-white/50" />
              <span className="text-small text-white/80">
                <span className="font-semibold text-white">{total.toLocaleString()}</span>{' '}
                vote{total !== 1 ? 's' : ''}
              </span>
            </div>

            {isActive && (
              <div className="flex items-center gap-2">
                <PollCountdown endAt={poll.endAt.toISOString()} />
              </div>
            )}

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-white/50" />
              <span className="text-small text-white/80">
                {isActive ? 'Closes' : 'Closed'}{' '}
                <span className="font-medium text-white">{formatDate(poll.endAt)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Body content ──────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-8">

        {/* Active — not yet voted */}
        {isActive && !hasVoted && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center mx-auto mb-5">
              <Clock className="w-7 h-7 text-[#2563EB]" />
            </div>
            <h2 className="text-h3 text-[#0F172A] mb-2">Voting is open</h2>
            <p className="text-body text-[#475569] mb-8 max-w-sm mx-auto">
              Closes {formatDatetime(poll.endAt)}. Cast your vote before it closes.
            </p>
            <Link
              href={`/polls/${id}/vote`}
              className="inline-flex items-center gap-2 h-11 px-8 bg-[#2563EB] text-white text-small font-semibold rounded-lg hover:bg-[#1D4ED8] transition-colors"
            >
              Vote Now
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Active — already voted */}
        {isActive && hasVoted && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-[#F0FDF4] rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-7 h-7 text-[#16A34A]" />
            </div>
            <h2 className="text-h3 text-[#0F172A] mb-2">You&apos;ve voted</h2>
            <p className="text-body text-[#475569] max-w-sm mx-auto">
              Results will be available once voting closes on {formatDatetime(poll.endAt)}.
            </p>
          </div>
        )}

        {/* Ended — awaiting reveal */}
        {isEnded && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-[#F8FAFC] rounded-full flex items-center justify-center mx-auto mb-5">
              <BarChart3 className="w-7 h-7 text-[#94A3B8]" />
            </div>
            <h2 className="text-h3 text-[#0F172A] mb-2">Voting has closed</h2>
            <p className="text-body text-[#475569] max-w-sm mx-auto">
              Results are being tallied and will be published soon.
            </p>
            {hasVoted && (
              <div className="mt-4 inline-flex items-center gap-1.5 text-small text-[#16A34A]">
                <CheckCircle2 className="w-4 h-4" />
                Your vote was recorded
              </div>
            )}
          </div>
        )}

        {/* Revealed — results with sidebar */}
        {isRevealed && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6">
            {/* Left: animated results */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-h3 text-[#0F172A]">Results</h2>
                {hasVoted && (
                  <div className="flex items-center gap-1.5 text-small text-[#16A34A]">
                    <CheckCircle2 className="w-4 h-4" />
                    You participated
                  </div>
                )}
              </div>

              <AnimatedResultBars options={resultOptions} />

              <p className="mt-6 pt-5 border-t border-[#E2E8F0] text-small text-[#94A3B8]">
                {total.toLocaleString()} total vote{total !== 1 ? 's' : ''} · Results are final
              </p>
            </div>

            {/* Right: info sidebar */}
            <div className="space-y-4">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="text-label text-[#94A3B8] uppercase tracking-wider">Poll info</h3>

                <div className="space-y-3">
                  <div>
                    <p className="text-caption text-[#94A3B8]">Total votes</p>
                    <p className="text-h3 text-[#0F172A]">{total.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-caption text-[#94A3B8]">Poll type</p>
                    <p className="text-small text-[#0F172A] font-medium">{TYPE_LABEL[poll.type] ?? poll.type}</p>
                  </div>
                  <div>
                    <p className="text-caption text-[#94A3B8]">Closed</p>
                    <p className="text-small text-[#0F172A] font-medium">{formatDatetime(poll.endAt)}</p>
                  </div>
                  <div>
                    <p className="text-caption text-[#94A3B8]">Status</p>
                    <p className="text-small text-[#16A34A] font-medium">Results published</p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm">
                <h3 className="text-label text-[#94A3B8] uppercase tracking-wider mb-3">Share results</h3>
                <p className="text-caption text-[#94A3B8] mb-3">Share this poll&apos;s results with others.</p>
                <ShareButton url={shareUrl} variant="light" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
