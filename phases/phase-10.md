# Phase 010 — Results Page & Charts (Recharts)
## Vota Voting Platform

> **Prerequisite:** Phase 9 complete. `npm run build` passes with zero errors.
> **References:** `features/results-analytics.md`, `concerns/performance-caching.md`

---

## Objective

Build the results visualization page using Recharts. Show bar chart by default with toggle to pie and donut. Include vote counts, percentages, and turnout stats. Only visible when poll.status === 'revealed'.

---

## Checklist

- [ ] Results page only accessible when status=revealed
- [ ] Bar chart (default view)
- [ ] Pie chart (toggle)
- [ ] Donut chart (toggle)
- [ ] Vote count and percentage per option
- [ ] Turnout stats (who voted vs eligible)
- [ ] Ranked results: show preference scores
- [ ] Rating results: show average rating per option
- [ ] Hidden message shown when status is ended (not yet revealed)

---

## Step 1 — Results Page (Server Component)

```tsx
// src/app/(admin)/polls/[id]/results/page.tsx
import { db } from '@/db'
import { polls, pollOptions, votes, voteItems } from '@/db/schema'
import { eq, count, sql } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import { ResultsCharts } from '@/components/charts/results-charts'
import Link from 'next/link'
import { Download } from 'lucide-react'

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const [poll] = await db.select().from(polls).where(eq(polls.id, id))
  if (!poll) notFound()

  // Only show results if revealed
  if (poll.status !== 'revealed') {
    return (
      <div className="p-6 max-w-2xl">
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-8 text-center">
          <h2 className="text-h3 text-[#D97706]">Results not yet available</h2>
          <p className="text-small text-[#92400E] mt-2">Results will be revealed automatically when the poll ends.</p>
        </div>
      </div>
    )
  }

  const options = await db.select().from(pollOptions).where(eq(pollOptions.pollId, id)).orderBy(pollOptions.position)
  const totalVotes = await db.select({ count: count() }).from(votes).where(eq(votes.pollId, id))
  const totalCount = totalVotes[0].count

  // Get vote counts per option
  const optionCounts = await db
    .select({ optionId: voteItems.optionId, count: count() })
    .from(voteItems)
    .innerJoin(votes, eq(voteItems.voteId, votes.id))
    .where(eq(votes.pollId, id))
    .groupBy(voteItems.optionId)

  const countMap = new Map(optionCounts.map((r) => [r.optionId, r.count]))

  const results = options.map((opt) => ({
    id: opt.id,
    text: opt.text,
    count: countMap.get(opt.id) ?? 0,
    percentage: totalCount > 0 ? Math.round(((countMap.get(opt.id) ?? 0) / totalCount) * 100) : 0,
  }))

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-h2 text-[#0F172A]">{poll.title}</h1>
          <p className="text-small text-[#475569] mt-1">{totalCount} total votes</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/api/export/${id}/pdf`} className="flex items-center gap-2 h-9 px-4 border border-[#E2E8F0] rounded-md text-small text-[#0F172A] hover:bg-[#F8FAFC]">
            <Download className="w-4 h-4" /> PDF
          </Link>
          <Link href={`/api/export/${id}/excel`} className="flex items-center gap-2 h-9 px-4 border border-[#E2E8F0] rounded-md text-small text-[#0F172A] hover:bg-[#F8FAFC]">
            <Download className="w-4 h-4" /> Excel
          </Link>
        </div>
      </div>
      <ResultsCharts results={results} pollType={poll.type} />
    </div>
  )
}
```

---

## Step 2 — Results Charts Component (Recharts)

```tsx
// src/components/charts/results-charts.tsx
'use client'
import { useState } from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#2563EB','#0F2B5B','#16A34A','#D97706','#0284C7','#6366F1','#DC2626','#94A3B8']

type Result = { id: string; text: string; count: number; percentage: number }

export function ResultsCharts({ results, pollType }: { results: Result[]; pollType: string }) {
  const [view, setView] = useState<'bar' | 'pie' | 'donut'>('bar')

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
      {/* View toggle */}
      <div className="flex gap-2 mb-6">
        {(['bar', 'pie', 'donut'] as const).map((v) => (
          <button key={v} onClick={() => setView(v)} className={`h-8 px-4 rounded-md text-small font-medium transition-colors ${view === v ? 'bg-[#2563EB] text-white' : 'border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'}`}>
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={320}>
        {view === 'bar' ? (
          <BarChart data={results} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="text" tick={{ fontSize: 12, fill: '#475569' }} />
            <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
            <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '13px' }} formatter={(v: number) => [`${v} votes`, '']} />
            <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} />
          </BarChart>
        ) : (
          <PieChart>
            <Pie data={results} dataKey="count" nameKey="text" cx="50%" cy="50%" innerRadius={view === 'donut' ? 80 : 0} outerRadius={130} label={({ text, percentage }) => \`\${text}: \${percentage}%\`} labelLine={false}>
              {results.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v: number) => [\`\${v} votes\`, '']} />
          </PieChart>
        )}
      </ResponsiveContainer>

      {/* Results table */}
      <div className="mt-6 space-y-2">
        {results.sort((a, b) => b.count - a.count).map((r, i) => (
          <div key={r.id} className="flex items-center gap-3">
            <span className="text-label text-[#94A3B8] w-4">{i + 1}</span>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-small text-[#0F172A]">{r.text}</span>
                <span className="text-small font-medium text-[#0F172A]">{r.count} ({r.percentage}%)</span>
              </div>
              <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-[#2563EB]" style={{ width: \`\${r.percentage}%\` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

---

## Next Phase

→ Proceed to `phases/phase-011.md`
