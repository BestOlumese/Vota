'use client'
import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

type OptionResult = {
  id: string
  text: string
  voteCount: number
  percentage: number
  isUserChoice: boolean
}

function AnimatedBar({ opt }: { opt: OptionResult }) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setWidth(opt.percentage), 120)
    return () => clearTimeout(t)
  }, [opt.percentage])

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {opt.isUserChoice && (
            <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
          )}
          <span
            className={`text-body truncate ${
              opt.isUserChoice ? 'font-semibold text-[#0F172A]' : 'text-[#475569]'
            }`}
          >
            {opt.text}
          </span>
          {opt.isUserChoice && (
            <span className="shrink-0 text-caption font-medium text-[#2563EB] bg-[#EFF6FF] px-1.5 py-0.5 rounded">
              Your vote
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-small font-semibold text-[#0F172A]">{opt.percentage}%</span>
          <span className="text-caption text-[#94A3B8]">({opt.voteCount})</span>
        </div>
      </div>
      <div className="h-3 bg-[#F1F5F9] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            opt.isUserChoice ? 'bg-[#2563EB]' : 'bg-[#94A3B8]'
          }`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  )
}

export function AnimatedResultBars({ options }: { options: OptionResult[] }) {
  return (
    <div className="space-y-5">
      {options.map((opt) => (
        <AnimatedBar key={opt.id} opt={opt} />
      ))}
    </div>
  )
}
