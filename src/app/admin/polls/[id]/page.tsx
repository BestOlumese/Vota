import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/db'
import { polls, pollOptions, votes } from '@/db/schema'
import { eq, count } from 'drizzle-orm'
import { ArrowLeft, Calendar, Users, Pencil, BarChart3 } from 'lucide-react'
import { PollActions } from '@/components/admin/poll-actions'
import { CopyLinkButton } from '@/components/shared/copy-link-button'

const STATUS_BADGE: Record<string, string> = {
  draft:    'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]',
  active:   'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]',
  ended:    'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  revealed: 'bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]',
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft', active: 'Active', ended: 'Ended', revealed: 'Results Live',
}

const TYPE_LABEL: Record<string, string> = {
  single: 'Single Choice', multiple: 'Multiple Choice',
  ranked: 'Ranked Choice', yesno: 'Yes / No', rating: 'Rating (1–5)',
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

  const [poll] = await db
    .select()
    .from(polls)
    .where(eq(polls.id, id))

  if (!poll) notFound()

  const options = await db
    .select()
    .from(pollOptions)
    .where(eq(pollOptions.pollId, id))
    .orderBy(pollOptions.position)

  const [{ voteCount }] = await db
    .select({ voteCount: count() })
    .from(votes)
    .where(eq(votes.pollId, id))

  return (
    <div>
      {/* Page header */}
      <div className="bg-white border-b border-[#E2E8F0] px-8 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Link
              href="/admin/polls"
              className="mt-0.5 w-8 h-8 flex items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-h2 text-[#0F172A]">{poll.title}</h1>
                <span
                  className={`inline-flex items-center text-label px-2.5 py-0.5 rounded-full ${STATUS_BADGE[poll.status]}`}
                >
                  {STATUS_LABEL[poll.status]}
                </span>
              </div>
              <p className="text-small text-[#475569] mt-1">
                {TYPE_LABEL[poll.type] ?? poll.type}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {poll.status === 'draft' && (
              <Link
                href={`/admin/polls/${id}/edit`}
                className="inline-flex items-center gap-2 h-9 px-4 bg-white border border-[#E2E8F0] text-small text-[#475569] rounded-md hover:bg-[#F8FAFC] transition-colors shrink-0"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </Link>
            )}
            {poll.status === 'revealed' && (
              <Link
                href={`/admin/polls/${id}/results`}
                className="inline-flex items-center gap-2 h-9 px-4 bg-[#0F2B5B] text-white text-small font-medium rounded-md hover:bg-[#1A3B7A] transition-colors shrink-0"
              >
                <BarChart3 className="w-4 h-4" />
                View Results
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Poll details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Info card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
            <h2 className="text-h4 text-[#0F172A] mb-4">Poll details</h2>

            {poll.description && (
              <div className="mb-5">
                <p className="text-label text-[#94A3B8] mb-1">Description</p>
                <p className="text-body text-[#475569]">{poll.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-label text-[#94A3B8] mb-1">Start date</p>
                <div className="flex items-center gap-1.5 text-small text-[#0F172A]">
                  <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                  {formatDatetime(poll.startAt)}
                </div>
              </div>
              <div>
                <p className="text-label text-[#94A3B8] mb-1">End date</p>
                <div className="flex items-center gap-1.5 text-small text-[#0F172A]">
                  <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                  {formatDatetime(poll.endAt)}
                </div>
              </div>
              <div>
                <p className="text-label text-[#94A3B8] mb-1">Public link</p>
                <CopyLinkButton slug={poll.slug} />
              </div>
            </div>
          </div>

          {/* Options card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
            <h2 className="text-h4 text-[#0F172A] mb-4">
              Options <span className="text-small font-normal text-[#94A3B8]">({options.length})</span>
            </h2>
            <div className="space-y-2">
              {options.map((opt, i) => (
                <div
                  key={opt.id}
                  className="flex items-center gap-3 p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                >
                  <span className="w-6 h-6 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-caption font-semibold text-[#475569] shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-body text-[#0F172A]">{opt.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Stats + Actions */}
        <div className="space-y-5">
          {/* Vote count */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-5">
            <p className="text-label text-[#94A3B8] mb-1">Total votes</p>
            <div className="flex items-end gap-2">
              <p className="text-h1 text-[#0F172A]">{Number(voteCount).toLocaleString()}</p>
              <div className="flex items-center gap-1 pb-1 text-small text-[#475569]">
                <Users className="w-3.5 h-3.5" />
                voters
              </div>
            </div>
          </div>

          {/* Actions card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h2 className="text-h4 text-[#0F172A] mb-1">Actions</h2>
            <p className="text-small text-[#475569] mb-4">
              {poll.status === 'draft' && 'Publish to allow voting.'}
              {poll.status === 'active' && 'Poll is live. Voting is open.'}
              {poll.status === 'ended' && 'Voting has closed. Awaiting result reveal.'}
              {poll.status === 'revealed' && 'Results are public.'}
            </p>
            <PollActions pollId={id} status={poll.status} />
          </div>
        </div>
      </div>
    </div>
  )
}
