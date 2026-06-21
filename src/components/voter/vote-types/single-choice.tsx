'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { castVote } from '@/app/(voter)/polls/[id]/vote/actions'
import SubmitButton from './submit-button'

type Option = { id: string; text: string }
type Props  = { pollId: string; options: Option[] }

export function SingleChoiceVote({ pollId, options }: Props) {
  const router = useRouter()
  const [selected, setSelected]   = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    if (!selected) return
    setIsLoading(true)
    const result = await castVote({ pollId, selections: [{ optionId: selected }] })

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
      {options.map((opt) => (
        <label
          key={opt.id}
          className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all duration-150 ${
            selected === opt.id
              ? 'border-[#2563EB] bg-[#EFF6FF]'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1] bg-white'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
              selected === opt.id ? 'border-[#2563EB]' : 'border-[#CBD5E1]'
            }`}
          >
            {selected === opt.id && <div className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />}
          </div>
          <input
            type="radio"
            name="choice"
            value={opt.id}
            checked={selected === opt.id}
            onChange={() => setSelected(opt.id)}
            className="sr-only"
          />
          <span className="text-body text-[#0F172A]">{opt.text}</span>
        </label>
      ))}
      <SubmitButton disabled={!selected} isLoading={isLoading} onClick={handleSubmit} />
    </div>
  )
}
