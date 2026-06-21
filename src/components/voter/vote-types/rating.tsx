'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Star } from 'lucide-react'
import { castVote } from '@/app/(voter)/polls/[id]/vote/actions'
import SubmitButton from './submit-button'

type Option = { id: string; text: string }
type Props  = { pollId: string; options: Option[] }

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0)
  const display = hovered || value

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={`w-6 h-6 transition-colors ${
              n <= display ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#D1D5DB]'
            }`}
          />
        </button>
      ))}
    </div>
  )
}

export function RatingVote({ pollId, options }: Props) {
  const router = useRouter()
  const [ratings, setRatings]     = useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = useState(false)

  const allRated = options.every((o) => (ratings[o.id] ?? 0) >= 1)

  const handleSubmit = async () => {
    if (!allRated) return
    setIsLoading(true)
    const result = await castVote({
      pollId,
      selections: options.map((o) => ({ optionId: o.id, rating: ratings[o.id] })),
    })

    if (!result.success) {
      toast.error(result.error)
      setIsLoading(false)
      return
    }

    toast.success('Your ratings have been submitted!')
    router.replace(`/polls/${pollId}`)
  }

  return (
    <div className="space-y-3">
      <p className="text-small text-[#475569]">Rate each option from 1 to 5 stars</p>
      {options.map((opt) => (
        <div key={opt.id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-between gap-4">
          <span className="text-body text-[#0F172A]">{opt.text}</span>
          <StarPicker
            value={ratings[opt.id] ?? 0}
            onChange={(v) => setRatings((prev) => ({ ...prev, [opt.id]: v }))}
          />
        </div>
      ))}
      <SubmitButton disabled={!allRated} isLoading={isLoading} onClick={handleSubmit} label="Submit Ratings" />
    </div>
  )
}
