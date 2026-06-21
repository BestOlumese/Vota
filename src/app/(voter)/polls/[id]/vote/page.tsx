import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { polls, pollOptions, votes } from '@/db/schema'
import { eq, and, count } from 'drizzle-orm'
import { ArrowLeft, Calendar, Users } from 'lucide-react'
import { SingleChoiceVote } from '@/components/voter/vote-types/single-choice'
import { MultipleChoiceVote } from '@/components/voter/vote-types/multiple-choice'
import { RankedVote } from '@/components/voter/vote-types/ranked'
import { YesNoVote } from '@/components/voter/vote-types/yes-no'
import { RatingVote } from '@/components/voter/vote-types/rating'
import { PollCountdown } from '@/components/voter/poll-countdown'

const TYPE_LABEL: Record<string, string> = {
  single:   'Single Choice',
  multiple: 'Multiple Choice',
  ranked:   'Ranked Choice',
  yesno:    'Yes / No',
  rating:   'Rating (1–5)',
}

function formatDate(date: Date) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default async function VotePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/login')

  const [poll] = await db.select().from(polls).where(eq(polls.id, id))
  if (!poll || poll.status === 'draft') notFound()

  if (poll.status !== 'active' || poll.endAt <= new Date()) redirect(`/polls/${id}`)

  const [existing] = await db
    .select({ id: votes.id })
    .from(votes)
    .where(and(eq(votes.pollId, id), eq(votes.userId, session.user.id)))

  if (existing) redirect(`/polls/${id}`)

  const [options, [{ totalVotes }]] = await Promise.all([
    db
      .select({ id: pollOptions.id, text: pollOptions.text })
      .from(pollOptions)
      .where(eq(pollOptions.pollId, id))
      .orderBy(pollOptions.position),
    db
      .select({ totalVotes: count() })
      .from(votes)
      .where(eq(votes.pollId, id)),
  ])

  const total = Number(totalVotes)

  function renderVoteComponent() {
    switch (poll.type) {
      case 'single':
        return <SingleChoiceVote pollId={id} options={options} />
      case 'multiple':
        return <MultipleChoiceVote pollId={id} options={options} />
      case 'ranked':
        return <RankedVote pollId={id} options={options} />
      case 'yesno': {
        const yes = options[0] ?? { id: '', text: 'Yes' }
        const no  = options[1] ?? { id: '', text: 'No' }
        return <YesNoVote pollId={id} yesOption={yes} noOption={no} />
      }
      case 'rating':
        return <RatingVote pollId={id} options={options} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── Navy cover header — matches poll detail ──────────── */}
      <div className="bg-[#0F2B5B]">
        <div className="max-w-2xl mx-auto px-6 sm:px-8 py-8">
          {/* Back link */}
          <Link
            href={`/polls/${id}`}
            className="inline-flex items-center gap-1.5 text-small text-white/70 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to poll
          </Link>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-caption font-medium px-2.5 py-0.5 rounded-full border bg-[#22C55E]/20 text-[#86EFAC] border-[#22C55E]/30">
              Active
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
            <p className="text-body text-white/70 mt-2 leading-relaxed max-w-xl">
              {poll.description}
            </p>
          )}

          {/* Stats bar */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-6 pt-5 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-white/50" />
              <span className="text-small text-white/80">
                <span className="font-semibold text-white">{total.toLocaleString()}</span>{' '}
                vote{total !== 1 ? 's' : ''} so far
              </span>
            </div>
            <PollCountdown endAt={poll.endAt.toISOString()} />
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-white/50" />
              <span className="text-small text-white/80">
                Closes <span className="font-medium text-white">{formatDate(poll.endAt)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Vote form ──────────────────────────────────────── */}
      <div className="max-w-2xl mx-auto px-6 sm:px-8 py-8">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
          <h2 className="text-h3 text-[#0F172A] mb-5">Cast your vote</h2>
          {renderVoteComponent()}
        </div>
      </div>
    </div>
  )
}
