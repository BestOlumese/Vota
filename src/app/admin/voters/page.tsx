import { db } from '@/db'
import { user, votes } from '@/db/schema'
import { eq, desc, count } from 'drizzle-orm'
import { VotersTable, type VoterRow } from '@/components/admin/voters-table'

export default async function VotersPage() {
  const voters = await db
    .select({
      id:            user.id,
      name:          user.name,
      email:         user.email,
      emailVerified: user.emailVerified,
      isBlocked:     user.isBlocked,
      createdAt:     user.createdAt,
    })
    .from(user)
    .where(eq(user.role, 'voter'))
    .orderBy(desc(user.createdAt))

  const voteCounts = await db
    .select({ userId: votes.userId, n: count() })
    .from(votes)
    .groupBy(votes.userId)
  const voteCountMap = new Map(voteCounts.map((v) => [v.userId, Number(v.n)]))

  const rows: VoterRow[] = voters.map((v) => ({
    id:            v.id,
    name:          v.name,
    email:         v.email,
    emailVerified: v.emailVerified,
    isBlocked:     v.isBlocked,
    pollsVoted:    voteCountMap.get(v.id) ?? 0,
    createdAt:     v.createdAt.toISOString(),
  }))

  const blocked = rows.filter((r) => r.isBlocked).length

  return (
    <div>
      <div className="bg-white border-b border-[#E2E8F0] px-8 py-5">
        <h1 className="text-h2 text-[#0F172A]">Voters</h1>
        <p className="text-small text-[#475569] mt-0.5">
          {rows.length} registered voter{rows.length !== 1 ? 's' : ''}
          {blocked > 0 && ` · ${blocked} suspended`}
        </p>
      </div>
      <div className="p-8">
        <VotersTable voters={rows} />
      </div>
    </div>
  )
}
