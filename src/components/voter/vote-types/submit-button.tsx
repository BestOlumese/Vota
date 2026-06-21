'use client'

type Props = {
  disabled: boolean
  isLoading: boolean
  onClick: () => void
  label?: string
}

export default function SubmitButton({ disabled, isLoading, onClick, label = 'Submit Vote' }: Props) {
  return (
    <div className="pt-2 space-y-2">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isLoading}
        className="w-full h-11 bg-[#2563EB] text-white text-small font-semibold rounded-md hover:bg-[#1D4ED8] disabled:opacity-40 disabled:pointer-events-none transition-colors"
      >
        {isLoading ? 'Submitting…' : label}
      </button>
      <p className="text-caption text-[#94A3B8] text-center">
        Your vote is final and cannot be changed after submission.
      </p>
    </div>
  )
}
