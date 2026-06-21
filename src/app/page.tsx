import Link from 'next/link'
import { headers } from 'next/headers'
import { BarChart3, CheckCircle2, Shield, UserPlus, ClipboardList, Clock, ChevronRight } from 'lucide-react'
import { Navbar } from '@/components/shared/navbar'
import { db } from '@/db'
import { polls, votes } from '@/db/schema'
import { eq, and, gt, count, desc } from 'drizzle-orm'
import { auth } from '@/lib/auth'

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create your account',
    description:
      'Register with your church email address and verify it. Takes less than a minute to set up.',
  },
  {
    step: '02',
    icon: ClipboardList,
    title: 'Vote on church matters',
    description:
      'Browse active polls — elections, decisions, surveys — and cast your vote securely. One vote per person, always.',
  },
  {
    step: '03',
    icon: BarChart3,
    title: 'Results revealed by admin',
    description:
      'When the poll closes, the admin reveals the results. View live charts and your full voting history.',
  },
]

const TYPE_LABEL: Record<string, string> = {
  single:   'Single Choice',
  multiple: 'Multiple Choice',
  ranked:   'Ranked Choice',
  yesno:    'Yes / No',
  rating:   'Rating (1–5)',
}

function formatDeadline(endAt: Date): string {
  const diff = endAt.getTime() - Date.now()
  if (diff <= 0) return 'Closing soon'
  const days  = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  if (days === 0 && hours === 0) return 'Less than 1 hour'
  if (days === 0) return `${hours}h remaining`
  if (days === 1) return '1 day remaining'
  return `${days} days remaining`
}

export default async function HomePage() {
  const now = new Date()

  const session = await auth.api.getSession({ headers: await headers() })

  // Count all truly active polls
  const [{ totalActive }] = await db
    .select({ totalActive: count() })
    .from(polls)
    .where(and(eq(polls.status, 'active'), gt(polls.endAt, now)))

  // Show only the 3 most recently created active polls
  const activePolls = await db
    .select()
    .from(polls)
    .where(and(eq(polls.status, 'active'), gt(polls.endAt, now)))
    .orderBy(desc(polls.createdAt))
    .limit(3)

  // Vote counts for all active polls
  const voteCounts = await db
    .select({ pollId: votes.pollId, n: count() })
    .from(votes)
    .groupBy(votes.pollId)
  const voteCountMap = new Map(voteCounts.map((v) => [v.pollId, Number(v.n)]))

  // Which polls has the current user already voted on?
  let votedPollIds = new Set<string>()
  if (session) {
    const userVotes = await db
      .select({ pollId: votes.pollId })
      .from(votes)
      .where(eq(votes.userId, session.user.id))
    votedPollIds = new Set(userVotes.map((v) => v.pollId))
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1">
        {/* ── Hero ── */}
        <section className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-6 py-24 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-full px-4 py-1.5 mb-8">
              <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
              <span className="text-caption font-semibold text-[#2563EB] uppercase tracking-wider">
                Official Church Voting Platform
              </span>
            </div>

            <h1
              className="font-semibold text-[#0F172A] max-w-2xl mb-5"
              style={{ fontSize: '42px', letterSpacing: '-0.02em', lineHeight: '1.15' }}
            >
              Your voice in every<br />church decision
            </h1>

            <p className="text-body text-[#475569] max-w-lg mb-10 leading-relaxed">
              Empowerment Gospel International&apos;s official platform for elections,
              leadership votes, and congregational polls — secure, private, and easy to use.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 mb-14">
              <Link
                href="/polls"
                className="inline-flex items-center h-11 px-7 bg-[#2563EB] text-white text-sm font-semibold rounded-md hover:bg-[#1D4ED8] transition-colors duration-150"
              >
                View Active Polls
              </Link>
              {!session && (
                <Link
                  href="/login"
                  className="inline-flex items-center h-11 px-7 bg-white text-[#0F172A] text-sm font-semibold border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] transition-colors duration-150"
                >
                  Sign In
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8 pt-6 border-t border-[#E2E8F0] w-full max-w-md">
              {[
                { icon: Shield,       label: 'End-to-end secure'  },
                { icon: CheckCircle2, label: 'One vote per person' },
                { icon: BarChart3,    label: 'Results revealed by admin'  },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-small text-[#475569]">
                  <Icon className="w-4 h-4 text-[#16A34A] shrink-0" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="bg-white border-b border-[#E2E8F0] py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-h2 text-[#0F172A] mb-2">How it works</h2>
              <p className="text-small text-[#475569]">Participating in church votes in three simple steps</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS.map(({ step, icon: Icon, title, description }) => (
                <div
                  key={step}
                  className="relative bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-8 overflow-hidden"
                >
                  <span
                    className="absolute top-4 right-5 font-bold text-[#E2E8F0] select-none leading-none"
                    style={{ fontSize: '56px' }}
                  >
                    {step}
                  </span>
                  <div className="w-11 h-11 bg-[#EFF6FF] rounded-xl flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5 text-[#2563EB]" />
                  </div>
                  <h3 className="text-h4 text-[#0F172A] mb-2">{title}</h3>
                  <p className="text-small text-[#475569] leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Active Polls ── */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-h2 text-[#0F172A]">Active Polls</h2>
                <p className="text-small text-[#475569] mt-1">
                  {totalActive > 0
                    ? totalActive > 3
                      ? `Showing 3 latest of ${totalActive} open polls`
                      : `${totalActive} poll${totalActive !== 1 ? 's' : ''} open for voting`
                    : 'Currently open for voting'}
                </p>
              </div>
              <Link
                href="/polls"
                className="text-small font-medium text-[#2563EB] hover:underline transition-colors"
              >
                View all polls →
              </Link>
            </div>

            {activePolls.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-24 text-center">
                <div className="w-14 h-14 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-4">
                  <BarChart3 className="w-7 h-7 text-[#94A3B8]" />
                </div>
                <h3 className="text-h4 text-[#0F172A] mb-1">No active polls</h3>
                <p className="text-small text-[#94A3B8] max-w-xs">
                  There are no polls open for voting right now. Check back soon or browse all polls.
                </p>
                <Link
                  href="/polls"
                  className="mt-6 inline-flex items-center h-9 px-5 text-small font-medium text-[#2563EB] border border-[#BFDBFE] bg-[#EFF6FF] rounded-md hover:bg-[#DBEAFE] transition-colors"
                >
                  Browse all polls
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {activePolls.map((poll) => {
                  const hasVoted = votedPollIds.has(poll.id)
                  const vc = voteCountMap.get(poll.id) ?? 0
                  return (
                    <div
                      key={poll.id}
                      className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col gap-4 hover:border-[#CBD5E1] hover:shadow-sm transition-all duration-150"
                    >
                      {/* Header */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {hasVoted ? (
                            <span className="text-label px-2.5 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Voted
                            </span>
                          ) : (
                            <span className="text-label px-2.5 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
                              Active
                            </span>
                          )}
                          <span className="inline-flex items-center h-5 px-2 bg-[#F1F5F9] rounded text-[10px] font-semibold text-[#475569] uppercase tracking-wider">
                            {TYPE_LABEL[poll.type] ?? poll.type}
                          </span>
                        </div>
                        <h3 className="text-h4 text-[#0F172A] leading-snug line-clamp-2">
                          {poll.title}
                        </h3>
                        {poll.description && (
                          <p className="text-small text-[#475569] mt-1.5 line-clamp-2 leading-relaxed">
                            {poll.description}
                          </p>
                        )}
                      </div>

                      {/* Meta */}
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1 text-caption text-[#94A3B8]">
                          <Clock className="w-3 h-3" />
                          {formatDeadline(poll.endAt)}
                        </span>
                        <span className="text-caption text-[#94A3B8]">
                          {vc.toLocaleString()} vote{vc !== 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* CTA */}
                      {hasVoted ? (
                        <Link
                          href={`/polls/${poll.id}`}
                          className="flex items-center justify-center gap-1.5 h-9 bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] text-small font-semibold rounded-md hover:bg-[#DCFCE7] transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          You&apos;ve voted
                        </Link>
                      ) : (
                        <Link
                          href={session ? `/polls/${poll.id}/vote` : '/login'}
                          className="flex items-center justify-center gap-1.5 h-9 bg-[#2563EB] text-white text-small font-semibold rounded-md hover:bg-[#1D4ED8] transition-colors duration-150"
                        >
                          Vote Now
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="bg-[#0F2B5B] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              <span className="font-bold text-[13px] text-white tracking-tight leading-snug text-center sm:text-left">
                Empowerment Gospel<br />International
              </span>
              <span className="text-small text-white/50 text-center sm:text-left">
                Official Church Voting Platform
              </span>
            </div>
            <p className="text-caption text-white/60 text-center sm:text-right">
              © {new Date().getFullYear()} Empowerment Gospel International
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
