import Link from 'next/link'
import { db } from '@/db'
import { polls, votes } from '@/db/schema'
import { desc, count } from 'drizzle-orm'
import { Plus } from 'lucide-react'
import { AdminPollsTable, type PollRow } from '@/components/admin/polls-table'

export default async function AdminPollsPage() {
  const now = new Date()

  const pollList = await db.select().from(polls).orderBy(desc(polls.createdAt))

  const voteCounts = await db
    .select({ pollId: votes.pollId, n: count() })
    .from(votes)
    .groupBy(votes.pollId)
  const voteCountMap = new Map(voteCounts.map((v) => [v.pollId, Number(v.n)]))

  const rows: PollRow[] = pollList.map((p) => ({
    id:              p.id,
    title:           p.title,
    description:     p.description ?? null,
    type:            p.type,
    dbStatus:        p.status,
    // Compute effective status: active polls past endAt are treated as ended
    effectiveStatus: p.status === 'active' && p.endAt <= now ? 'ended' : p.status,
    endAt:           p.endAt.toISOString(),
    voteCount:       voteCountMap.get(p.id) ?? 0,
  }))

  return (
    <div>
      {/* Page header */}
      <div className="bg-white border-b border-[#E2E8F0] px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-h2 text-[#0F172A]">Polls</h1>
            <p className="text-small text-[#475569] mt-0.5">
              {pollList.length} poll{pollList.length !== 1 ? 's' : ''} total
            </p>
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

      <div className="p-8">
        <AdminPollsTable polls={rows} />
      </div>
    </div>
  )
}
