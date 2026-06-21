'use client'
import {
  BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Legend,
} from 'recharts'

const COLORS = ['#2563EB', '#16A34A', '#D97706', '#0284C7', '#6366F1', '#DC2626']

const TYPE_LABEL: Record<string, string> = {
  single: 'Single', multiple: 'Multiple', ranked: 'Ranked', yesno: 'Yes/No', rating: 'Rating',
}

export type VotesBarItem  = { title: string; votes: number }
export type TypeDonutItem = { type: string; count: number }

export function VotesBarChart({ data }: { data: VotesBarItem[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 40 }}>
        <XAxis
          dataKey="title"
          tick={{ fontSize: 10, fill: '#475569' }}
          tickLine={false}
          axisLine={false}
          angle={-35}
          textAnchor="end"
          interval={0}
        />
        <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '13px' }}
          formatter={(v) => [`${v} votes`, '']}
        />
        <Bar dataKey="votes" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function TypeDonutChart({ data }: { data: TypeDonutItem[] }) {
  const labeled = data.map((d) => ({ ...d, name: TYPE_LABEL[d.type] ?? d.type }))
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={labeled}
          dataKey="count"
          nameKey="name"
          cx="50%"
          cy="45%"
          innerRadius={60}
          outerRadius={90}
        >
          {labeled.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
        />
        <Tooltip
          contentStyle={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '13px' }}
          formatter={(v) => [`${v} polls`, '']}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
