'use client'
import { useState } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts'

const COLORS = [
  '#2563EB', '#0F2B5B', '#16A34A', '#D97706',
  '#0284C7', '#6366F1', '#DC2626', '#94A3B8',
]

export type ResultItem = {
  id:               string
  text:             string
  count:            number
  percentage:       number
  avgRating?:       number
  score?:           number
  firstPlaceVotes?: number
}

type Props = {
  results:  ResultItem[]
  pollType: string
}

type View = 'bar' | 'pie' | 'donut'

const STAR_FULL  = '★'
const STAR_EMPTY = '☆'

function Stars({ value }: { value: number }) {
  return (
    <span className="text-[#D97706] text-small tracking-tight" title={`${value.toFixed(1)} / 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        i < Math.round(value) ? STAR_FULL : STAR_EMPTY
      )).join('')}
    </span>
  )
}

export function ResultsCharts({ results, pollType }: Props) {
  const [view, setView] = useState<View>('bar')

  const isRanked = pollType === 'ranked'
  const isRating = pollType === 'rating'
  const isStandard = !isRanked && !isRating

  // Data used for charts
  const chartData = isRanked
    ? results.map((r) => ({ ...r, value: r.score ?? 0 }))
    : isRating
      ? results.map((r) => ({ ...r, value: r.avgRating ?? 0 }))
      : results.map((r) => ({ ...r, value: r.count }))

  const sortedResults = [...results].sort((a, b) => {
    if (isRanked)  return (b.score ?? 0) - (a.score ?? 0)
    if (isRating)  return (b.avgRating ?? 0) - (a.avgRating ?? 0)
    return b.count - a.count
  })

  const winner = sortedResults[0]

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
      {/* Header row */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          {winner && (
            <p className="text-small text-[#475569]">
              Leading:{' '}
              <span className="font-semibold text-[#0F172A]">{winner.text}</span>
              {isRating && winner.avgRating != null && (
                <span className="ml-2 text-[#D97706]">{winner.avgRating.toFixed(1)} / 5</span>
              )}
              {isRanked && winner.score != null && (
                <span className="ml-2 text-[#475569]">score {winner.score}</span>
              )}
              {isStandard && (
                <span className="ml-2 text-[#475569]">
                  {winner.count} votes ({winner.percentage}%)
                </span>
              )}
            </p>
          )}
        </div>

        {/* Toggle — only for standard polls */}
        {isStandard && (
          <div className="flex gap-1">
            {(['bar', 'pie', 'donut'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`h-8 px-3 rounded-md text-small font-medium transition-colors ${
                  view === v
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chart */}
      <div style={{ minHeight: 280 }}>
        <ResponsiveContainer width="100%" height={280}>
          {isStandard && (view === 'pie' || view === 'donut') ? (
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="text"
                cx="50%"
                cy="50%"
                innerRadius={view === 'donut' ? 70 : 0}
                outerRadius={120}
                label={({ name, percent }: { name?: string; percent?: number }) =>
                  `${name ?? ''}: ${Math.round((percent ?? 0) * 100)}%`
                }
                labelLine={view !== 'donut'}
              >
                {chartData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '13px' }}
                formatter={(v) => [`${v} votes`, '']}
              />
            </PieChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              layout="horizontal"
            >
              <XAxis
                dataKey="text"
                tick={{ fontSize: 11, fill: '#475569' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#94A3B8' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '13px' }}
                formatter={(v) => {
                  const n = Number(v)
                  if (isRating) return [`${n.toFixed(2)} avg`, '']
                  if (isRanked) return [`Score: ${n}`, '']
                  return [`${n} votes`, '']
                }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Results table */}
      <div className="mt-6 space-y-3 border-t border-[#E2E8F0] pt-5">
        {sortedResults.map((r, i) => (
          <div key={r.id} className="flex items-center gap-3">
            <span className="text-label text-[#94A3B8] w-5 text-right shrink-0">{i + 1}</span>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1 gap-2">
                <span className="text-small text-[#0F172A] truncate">{r.text}</span>
                <span className="text-small font-medium text-[#0F172A] shrink-0 flex items-center gap-2">
                  {isRating && r.avgRating != null ? (
                    <>
                      <Stars value={r.avgRating} />
                      <span className="text-[#475569]">{r.avgRating.toFixed(2)}</span>
                      <span className="text-[#94A3B8]">({r.count})</span>
                    </>
                  ) : isRanked ? (
                    <>
                      <span>Score: {r.score ?? 0}</span>
                      <span className="text-[#94A3B8]">({r.firstPlaceVotes ?? 0} ×1st)</span>
                    </>
                  ) : (
                    `${r.count} (${r.percentage}%)`
                  )}
                </span>
              </div>
              <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${r.percentage}%`,
                    backgroundColor: COLORS[i % COLORS.length],
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
