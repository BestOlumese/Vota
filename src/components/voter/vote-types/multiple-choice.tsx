'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { castVote } from '@/app/(voter)/polls/[id]/vote/actions'
import SubmitButton from './submit-button'

type Option = { id: string; text: string }
type Props  = { pollId: string; options: Option[] }

export function MultipleChoiceVote({ pollId, options }: Props) {
  const router = useRouter()
  const [selected, setSelected]   = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleSubmit = async () => {
    if (selected.size === 0) return
    setIsLoading(true)
    const result = await castVote({
      pollId,
      selections: [...selected].map((optionId) => ({ optionId })),
    })

    if (!result.success) {
      toast.error(result.error)
      setIsLoading(false)
      return
    }

    toast.success('Your vote has been submitted!')
    router.replace(`/polls/${pollId}`)
  }

  return (
    <div className="space-y-3">
      <p className="text-small text-[#475569]">Select all that apply</p>
      {options.map((opt) => {
        const isChecked = selected.has(opt.id)
        return (
          <label
            key={opt.id}
            className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all duration-150 ${
              isChecked ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-[#E2E8F0] hover:border-[#CBD5E1] bg-white'
            }`}
          >
            <div
              className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                isChecked ? 'border-[#2563EB] bg-[#2563EB]' : 'border-[#CBD5E1]'
              }`}
            >
              {isChecked && (
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <input type="checkbox" checked={isChecked} onChange={() => toggle(opt.id)} className="sr-only" />
            <span className="text-body text-[#0F172A]">{opt.text}</span>
          </label>
        )
      })}
      <SubmitButton disabled={selected.size === 0} isLoading={isLoading} onClick={handleSubmit} />
    </div>
  )
}
