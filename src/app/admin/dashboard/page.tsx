import Link from 'next/link'
import { db } from '@/db'
import { polls, votes, user } from '@/db/schema'
import { count, eq, desc } from 'drizzle-orm'
import { BarChart3, ListChecks, Users, Vote, Plus, Clock, ChevronRight, Eye } from 'lucide-react'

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
  single: 'Single', multiple: 'Multiple', ranked: 'Ranked', yesno: 'Yes/No', rating: 'Rating',
}

function formatDate(date: Date) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function getDashboardData() {
  const [totalPolls, activePolls, totalVoters, totalVotes, recentPolls, voteCounts] =
    await Promise.all([
      db.select({ n: count() }).from(polls),
      db.select({ n: count() }).from(polls).where(eq(polls.status, 'active')),
      db.select({ n: count() }).from(user).where(eq(user.role, 'voter')),
      db.select({ n: count() }).from(votes),
      db.select().from(polls).orderBy(desc(polls.createdAt)).limit(5),
      db.select({ pollId: votes.pollId, n: count() }).from(votes).groupBy(votes.pollId),
    ])

  return {
    stats: {
      totalPolls:  Number(totalPolls[0]?.n  ?? 0),
      activePolls: Number(activePolls[0]?.n  ?? 0),
      totalVoters: Number(totalVoters[0]?.n  ?? 0),
      totalVotes:  Number(totalVotes[0]?.n   ?? 0),
    },
    recentPolls,
    voteCountMap: new Map(voteCounts.map((v) => [v.pollId, Number(v.n)])),
  }
}

const STATS = [
  { key: 'totalPolls'  as const, label: 'Total Polls',       icon: ListChecks },
  { key: 'activePolls' as const, label: 'Active Now',        icon: BarChart3  },
  { key: 'totalVoters' as const, label: 'Registered Voters', icon: Users      },
  { key: 'totalVotes'  as const, label: 'Total Votes Cast',  icon: Vote       },
]

export default async function AdminDashboardPage() {
  const { stats, recentPolls, voteCountMap } = await getDashboardData()

  return (
    <div>
      {/* Page header */}
      <div className="bg-white border-b border-[#E2E8F0] px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-h2 text-[#0F172A]">Dashboard</h1>
            <p className="text-small text-[#475569] mt-0.5">Overview of your voting platform</p>
          </div>
          <Link
            href="/admin/polls/new"
            className="inline-flex items-center gap-2 h-9 px-4 bg-[#2563EB] text-white text-small font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Poll
          </Link>
        </div>
      </div>

      <div className="p-8 space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {STATS.map(({ key, label, icon: Icon }) => (
            <div key={key} className="bg-white border border-[#E2E8F0] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-label text-[#94A3B8]">{label}</p>
                <div className="w-8 h-8 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#475569]" />
                </div>
              </div>
              <p className="text-h1 text-[#0F172A]">{stats[key].toLocaleString()}</p>
            </div>
          ))}
        </div>

        {/* Recent polls */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-h4 text-[#0F172A]">Recent Polls</h2>
            <Link
              href="/admin/polls"
              className="inline-flex items-center gap-1 text-small font-medium text-[#2563EB] hover:underline"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentPolls.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-3">
                <ListChecks className="w-5 h-5 text-[#94A3B8]" />
              </div>
              <p className="text-small text-[#94A3B8]">No polls yet.</p>
              <Link
                href="/admin/polls/new"
                className="mt-4 inline-flex items-center gap-1.5 h-8 px-4 bg-[#2563EB] text-white text-small font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Create your first poll
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-small min-w-[520px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0]">
                    <th className="text-left text-label text-[#94A3B8] py-3 px-6 font-medium">Poll</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-4 font-medium hidden sm:table-cell">Type</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-4 font-medium">Status</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-4 font-medium">Votes</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-4 font-medium hidden md:table-cell">Created</th>
                    <th className="py-3 px-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {recentPolls.map((poll) => {
                    const now = new Date()
                    const effectiveStatus =
                      poll.status === 'active' && poll.endAt <= now ? 'ended' : poll.status
                    const vc = voteCountMap.get(poll.id) ?? 0
                    return (
                      <tr key={poll.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3.5 px-6">
                          <p className="font-medium text-[#0F172A] max-w-[220px] truncate">{poll.title}</p>
                        </td>
                        <td className="py-3.5 px-4 text-[#475569] hidden sm:table-cell">
                          {TYPE_LABEL[poll.type] ?? poll.type}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-label px-2.5 py-0.5 rounded-full ${STATUS_BADGE[effectiveStatus] ?? STATUS_BADGE.draft}`}>
                            {STATUS_LABEL[effectiveStatus] ?? effectiveStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#0F172A] font-medium">
                          {vc.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 hidden md:table-cell">
                          <span className="flex items-center gap-1 text-caption text-[#94A3B8]">
                            <Clock className="w-3 h-3" />
                            {formatDate(poll.createdAt)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <Link
                            href={`/admin/polls/${poll.id}`}
                            className="inline-flex items-center gap-1.5 h-7 px-3 bg-white border border-[#E2E8F0] text-small text-[#475569] rounded-md hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <h2 className="text-h4 text-[#0F172A] mb-4">Quick actions</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/polls/new"
              className="inline-flex items-center gap-2 h-9 px-4 bg-[#2563EB] text-white text-small font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
            >
              <Plus className="w-4 h-4" />
              New poll
            </Link>
            <Link
              href="/admin/polls"
              className="inline-flex items-center gap-2 h-9 px-4 bg-white text-[#475569] text-small font-medium border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] transition-colors"
            >
              <ListChecks className="w-4 h-4" />
              Manage polls
            </Link>
            <Link
              href="/admin/voters"
              className="inline-flex items-center gap-2 h-9 px-4 bg-white text-[#475569] text-small font-medium border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] transition-colors"
            >
              <Users className="w-4 h-4" />
              View voters
            </Link>
            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-2 h-9 px-4 bg-white text-[#475569] text-small font-medium border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              Analytics
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
