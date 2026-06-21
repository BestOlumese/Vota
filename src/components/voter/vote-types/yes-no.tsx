'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { castVote } from '@/app/(voter)/polls/[id]/vote/actions'
import SubmitButton from './submit-button'

type Option = { id: string; text: string }
type Props  = { pollId: string; yesOption: Option; noOption: Option }

export function YesNoVote({ pollId, yesOption, noOption }: Props) {
  const router = useRouter()
  const [selected, setSelected]   = useState<'yes' | 'no' | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    if (!selected) return
    setIsLoading(true)
    const optionId = selected === 'yes' ? yesOption.id : noOption.id
    const result = await castVote({ pollId, selections: [{ optionId }] })

    if (!result.success) {
      toast.error(result.error)
      setIsLoading(false)
      return
    }

    toast.success('Your vote has been submitted!')
    router.replace(`/polls/${pollId}`)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setSelected('yes')}
          className={`h-24 rounded-xl text-h3 font-semibold border-2 transition-all duration-150 ${
            selected === 'yes'
              ? 'border-[#16A34A] bg-[#F0FDF4] text-[#15803D]'
              : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#86EFAC] hover:bg-[#F0FDF4]'
          }`}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => setSelected('no')}
          className={`h-24 rounded-xl text-h3 font-semibold border-2 transition-all duration-150 ${
            selected === 'no'
              ? 'border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]'
              : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#FCA5A5] hover:bg-[#FEF2F2]'
          }`}
        >
          No
        </button>
      </div>
      <SubmitButton disabled={!selected} isLoading={isLoading} onClick={handleSubmit} />
    </div>
  )
}
