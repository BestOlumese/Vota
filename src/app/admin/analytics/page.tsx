import Link from 'next/link'
import { db } from '@/db'
import { polls, votes, voteItems, pollOptions, user } from '@/db/schema'
import { count, eq, ne, desc } from 'drizzle-orm'
import { BarChart3, Users, Trophy, Clock } from 'lucide-react'
import {
  VotesBarChart, TypeDonutChart,
  type VotesBarItem, type TypeDonutItem,
} from '@/components/admin/analytics-charts'

const STATUS_BADGE: Record<string, string> = {
  draft:    'bg-[#EEF2FF] text-[#4338CA]',
  active:   'bg-[#F0FDF4] text-[#15803D]',
  ended:    'bg-[#FEF2F2] text-[#B91C1C]',
  revealed: 'bg-[#F0F9FF] text-[#0369A1]',
}
const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft', active: 'Active', ended: 'Ended', revealed: 'Results Live',
}
const TYPE_LABEL: Record<string, string> = {
  single: 'Single Choice', multiple: 'Multiple Choice',
  ranked: 'Ranked Choice', yesno: 'Yes / No', rating: 'Rating',
}

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default async function AnalyticsPage() {
  const [totalVotersRes, allPolls, voteCounts, typeDistribution, recentActivity, optionVotes] =
    await Promise.all([
      db.select({ n: count() }).from(user).where(eq(user.role, 'voter')),
      db.select().from(polls).where(ne(polls.status, 'draft' as never)).orderBy(desc(polls.createdAt)),
      db.select({ pollId: votes.pollId, total: count() }).from(votes).groupBy(votes.pollId),
      db.select({ type: polls.type, n: count() }).from(polls).where(ne(polls.status, 'draft' as never)).groupBy(polls.type),
      db
        .select({
          votedAt:    votes.createdAt,
          voterName:  user.name,
          pollTitle:  polls.title,
          pollId:     votes.pollId,
        })
        .from(votes)
        .innerJoin(user, eq(votes.userId, user.id))
        .innerJoin(polls, eq(votes.pollId, polls.id))
        .orderBy(desc(votes.createdAt))
        .limit(5),
      db
        .select({ pollId: pollOptions.pollId, optionText: pollOptions.text, optionVotes: count() })
        .from(voteItems)
        .innerJoin(pollOptions, eq(voteItems.optionId, pollOptions.id))
        .groupBy(pollOptions.pollId, pollOptions.id, pollOptions.text),
    ])

  const totalVoters = Number(totalVotersRes[0]?.n ?? 0)
  const voteCountMap = new Map(voteCounts.map((v) => [v.pollId, Number(v.total)]))

  // Top option per poll
  const topOptionMap = new Map<string, string>()
  const bestCount    = new Map<string, number>()
  for (const row of optionVotes) {
    const n = Number(row.optionVotes)
    if (!bestCount.has(row.pollId) || n > bestCount.get(row.pollId)!) {
      bestCount.set(row.pollId, n)
      topOptionMap.set(row.pollId, row.optionText)
    }
  }

  const now = new Date()
  const rows = allPolls
    .map((p) => {
      const effectiveStatus = p.status === 'active' && p.endAt <= now ? 'ended' : p.status
      const voteCount = voteCountMap.get(p.id) ?? 0
      const turnoutPct =
        totalVoters > 0 ? Math.min(100, (voteCount / totalVoters) * 100) : 0
      return { poll: p, effectiveStatus, voteCount, turnoutPct, topOption: topOptionMap.get(p.id) ?? '—' }
    })
    .sort((a, b) => b.voteCount - a.voteCount)

  const totalVotesCast = rows.reduce((s, r) => s + r.voteCount, 0)
  const avgTurnout =
    totalVoters > 0 && rows.length > 0
      ? (rows.reduce((s, r) => s + r.turnoutPct, 0) / rows.length).toFixed(1)
      : '—'

  const topPoll = rows[0]

  // Data for charts
  const barData: VotesBarItem[] = rows
    .slice(0, 10)
    .map((r) => ({ title: r.poll.title.length > 22 ? r.poll.title.slice(0, 22) + '…' : r.poll.title, votes: r.voteCount }))

  const donutData: TypeDonutItem[] = typeDistribution.map((t) => ({ type: t.type, count: Number(t.n) }))

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="border-b border-[#E2E8F0] pb-5 mb-6">
        <h1 className="text-h2 text-[#0F172A]">Analytics</h1>
        <p className="text-small text-[#475569] mt-1">Platform overview and per-poll statistics</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Published Polls',   value: rows.length,       icon: BarChart3 },
          { label: 'Registered Voters', value: totalVoters,       icon: Users     },
          { label: 'Total Votes Cast',  value: totalVotesCast,    icon: BarChart3 },
          { label: 'Avg Turnout',       value: `${avgTurnout}%`,  icon: Users     },
        ].map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-white border border-[#E2E8F0] rounded-lg p-5">
              <p className="text-label text-[#94A3B8] flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" />
                {s.label}
              </p>
              <p className="text-h2 text-[#0F172A] mt-1 font-semibold">
                {typeof s.value === 'number' ? s.value.toLocaleString() : s.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Votes per poll bar chart */}
        <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-6">
          <h2 className="text-h4 text-[#0F172A] mb-4">Votes per Poll</h2>
          {rows.length === 0 ? (
            <div className="flex items-center justify-center h-[240px] text-small text-[#94A3B8]">No data yet</div>
          ) : (
            <VotesBarChart data={barData} />
          )}
        </div>

        {/* Poll type donut */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <h2 className="text-h4 text-[#0F172A] mb-4">Poll Types</h2>
          {donutData.length === 0 ? (
            <div className="flex items-center justify-center h-[240px] text-small text-[#94A3B8]">No data yet</div>
          ) : (
            <TypeDonutChart data={donutData} />
          )}
        </div>
      </div>

      {/* Highlight + Activity row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Most active poll */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <h2 className="text-h4 text-[#0F172A] mb-4 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#D97706]" />
            Most Active Poll
          </h2>
          {topPoll ? (
            <div className="space-y-3">
              <p className="font-semibold text-[#0F172A] text-body leading-snug">{topPoll.poll.title}</p>
              <div className="flex items-center gap-4">
                <span className={`text-label px-2.5 py-0.5 rounded-full ${STATUS_BADGE[topPoll.effectiveStatus]}`}>
                  {STATUS_LABEL[topPoll.effectiveStatus]}
                </span>
                <span className="text-small text-[#475569]">
                  {topPoll.voteCount.toLocaleString()} votes
                </span>
              </div>
              <div className="bg-[#F8FAFC] rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-small">
                  <span className="text-[#94A3B8]">Turnout</span>
                  <span className="font-medium text-[#0F172A]">{topPoll.turnoutPct.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div className="h-full bg-[#2563EB] rounded-full" style={{ width: `${topPoll.turnoutPct}%` }} />
                </div>
                {topPoll.topOption !== '—' && (
                  <div className="flex justify-between text-small pt-1">
                    <span className="text-[#94A3B8]">Leading option</span>
                    <span className="font-medium text-[#0F172A] truncate max-w-[160px]">{topPoll.topOption}</span>
                  </div>
                )}
              </div>
              {topPoll.effectiveStatus === 'revealed' && (
                <Link
                  href={`/admin/polls/${topPoll.poll.id}/results`}
                  className="inline-flex items-center gap-1.5 h-8 px-3 bg-[#0F2B5B] text-white text-small font-medium rounded-md hover:bg-[#1A3B7A] transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  View Results
                </Link>
              )}
            </div>
          ) : (
            <p className="text-small text-[#94A3B8]">No polls published yet.</p>
          )}
        </div>

        {/* Recent activity */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <h2 className="text-h4 text-[#0F172A] mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#2563EB]" />
            Recent Activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="text-small text-[#94A3B8]">No votes have been cast yet.</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[10px] font-bold text-[#2563EB]">
                      {a.voterName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-small text-[#0F172A]">
                      <span className="font-medium">{a.voterName}</span> voted in{' '}
                      <Link href={`/admin/polls/${a.pollId}`} className="text-[#2563EB] hover:underline truncate">
                        {a.pollTitle.length > 32 ? a.pollTitle.slice(0, 32) + '…' : a.pollTitle}
                      </Link>
                    </p>
                    <p className="text-caption text-[#94A3B8] mt-0.5">{timeAgo(a.votedAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Per-poll table */}
      {rows.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-20 text-center">
          <p className="text-h4 text-[#0F172A] mb-1">No published polls yet</p>
          <p className="text-small text-[#94A3B8]">Publish a poll to see analytics here.</p>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-h4 text-[#0F172A]">All Polls</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-small min-w-[640px]">
              <thead>
                <tr className="border-b border-[#E2E8F0]">
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Poll</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium hidden sm:table-cell">Type</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Status</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Votes</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Turnout</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium hidden lg:table-cell">Top Option</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {rows.map(({ poll, effectiveStatus, voteCount, turnoutPct, topOption }) => (
                  <tr key={poll.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#0F172A] max-w-[200px] truncate">{poll.title}</p>
                    </td>
                    <td className="py-3.5 px-5 text-[#475569] hidden sm:table-cell">
                      {TYPE_LABEL[poll.type] ?? poll.type}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`text-label px-2.5 py-0.5 rounded-full ${STATUS_BADGE[effectiveStatus] ?? STATUS_BADGE.draft}`}>
                        {STATUS_LABEL[effectiveStatus] ?? effectiveStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-[#0F172A]">
                      {voteCount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <div className="w-14 h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                          <div className="h-full bg-[#2563EB] rounded-full" style={{ width: `${turnoutPct}%` }} />
                        </div>
                        <span className="text-[#0F172A]">{turnoutPct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-[#475569] max-w-[160px] truncate hidden lg:table-cell">
                      {topOption}
                    </td>
                    <td className="py-3.5 px-5">
                      {effectiveStatus === 'revealed' && (
                        <Link
                          href={`/admin/polls/${poll.id}/results`}
                          className="inline-flex items-center gap-1.5 h-7 px-3 bg-[#0F2B5B] text-white text-small font-medium rounded-md hover:bg-[#1A3B7A] transition-colors"
                        >
                          <BarChart3 className="w-3 h-3" />
                          Results
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
