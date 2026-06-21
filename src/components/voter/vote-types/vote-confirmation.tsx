'use client'
import Link from 'next/link'
import { CheckCircle2, BarChart3 } from 'lucide-react'

type Props = {
  choices: string[]    // display text for each selection
  pollId: string
  label?: string       // optional override e.g. "Your ranking" "Your ratings"
}

export default function VoteConfirmation({ choices, pollId, label = 'Your selection' }: Props) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 flex flex-col items-center text-center gap-5">
      <div className="w-16 h-16 bg-[#F0FDF4] rounded-full flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8 text-[#16A34A]" />
      </div>

      <div>
        <h2 className="text-h3 text-[#0F172A] mb-1">Vote submitted!</h2>
        <p className="text-small text-[#475569]">Your vote has been recorded and cannot be changed.</p>
      </div>

      <div className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-5 py-4 text-left">
        <p className="text-label text-[#94A3B8] mb-2">{label}</p>
        <ul className="space-y-1.5">
          {choices.map((c, i) => (
            <li key={i} className="flex items-start gap-2 text-body text-[#0F172A]">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
              {c}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href={`/polls/${pollId}`}
          className="inline-flex items-center gap-1.5 h-9 px-4 text-small font-medium text-[#475569] border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] transition-colors"
        >
          <BarChart3 className="w-4 h-4" />
          View poll
        </Link>
        <Link
          href="/polls"
          className="inline-flex items-center h-9 px-4 text-small font-medium text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md hover:bg-[#DBEAFE] transition-colors"
        >
          Browse polls
        </Link>
      </div>
    </div>
  )
}
