'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, Trash2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { createPoll } from '../actions'
import { POLL_TYPES } from '@/lib/validations'

// Client-side form schema (options validated manually)
const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().max(1000).optional(),
  type: z.enum(POLL_TYPES),
  startAt: z.string().min(1, 'Start date is required'),
  endAt: z.string().min(1, 'End date is required'),
})
type FormValues = z.infer<typeof formSchema>

const POLL_TYPE_OPTIONS = [
  { value: 'single',   label: 'Single Choice',     desc: 'Voters pick exactly one option' },
  { value: 'multiple', label: 'Multiple Choice',    desc: 'Voters pick one or more options' },
  { value: 'ranked',   label: 'Ranked Choice',      desc: 'Voters rank options by preference' },
  { value: 'yesno',    label: 'Yes / No',           desc: 'Simple binary vote — Yes or No' },
  { value: 'rating',   label: 'Rating (1–5)',       desc: 'Voters rate each option 1 to 5 stars' },
] as const

const inputClass =
  'w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow duration-150'

export default function NewPollPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [options, setOptions] = useState<string[]>(['', ''])
  const [optionError, setOptionError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { type: 'single' },
  })

  const selectedType = watch('type')
  const isYesNo = selectedType === 'yesno'

  const addOption = () => {
    if (options.length < 20) setOptions([...options, ''])
  }
  const removeOption = (i: number) => {
    if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i))
  }
  const updateOption = (i: number, val: string) => {
    setOptions((prev) => prev.map((o, idx) => (idx === i ? val : o)))
    if (optionError) setOptionError(null)
  }

  const onSubmit = async (formData: FormValues) => {
    if (!isYesNo) {
      const filled = options.filter((o) => o.trim())
      if (filled.length < 2) {
        setOptionError('At least 2 options are required')
        return
      }
      if (options.some((o) => !o.trim())) {
        setOptionError('All options must have a value')
        return
      }
    }

    setIsLoading(true)
    const result = await createPoll({
      ...formData,
      options: isYesNo ? undefined : options,
      startAt: new Date(formData.startAt),
      endAt: new Date(formData.endAt),
    })
    setIsLoading(false)

    if (result.error) {
      const msg = result.error._root?.[0] ?? 'Failed to create poll'
      toast.error(msg)
      return
    }

    toast.success('Poll created as draft')
    router.push(`/admin/polls/${result.data.id}`)
  }

  return (
    <div>
      {/* Page header */}
      <div className="bg-white border-b border-[#E2E8F0] px-8 py-5">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/polls"
            className="w-8 h-8 flex items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-h2 text-[#0F172A]">Create a new poll</h1>
            <p className="text-small text-[#475569] mt-0.5">
              Fill in the details below. Poll will be saved as draft.
            </p>
          </div>
        </div>
      </div>

      <div className="p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-small font-medium text-[#0F172A]">Poll title *</label>
            <input
              {...register('title')}
              placeholder="e.g. Annual leadership election 2026"
              className={inputClass}
            />
            {errors.title && (
              <p className="text-caption text-[#DC2626]">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-small font-medium text-[#0F172A]">
              Description <span className="text-[#94A3B8] font-normal">(optional)</span>
            </label>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="Provide context for voters..."
              className="w-full px-3 py-2.5 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow duration-150 resize-none"
            />
          </div>

          {/* Poll type */}
          <div className="space-y-2">
            <label className="text-small font-medium text-[#0F172A]">Poll type *</label>
            <div className="grid grid-cols-1 gap-2">
              {POLL_TYPE_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-3.5 border rounded-lg cursor-pointer transition-colors ${
                    selectedType === opt.value
                      ? 'border-[#2563EB] bg-[#EFF6FF]'
                      : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <input
                    type="radio"
                    value={opt.value}
                    {...register('type')}
                    className="mt-0.5 accent-[#2563EB]"
                  />
                  <div>
                    <p className="text-small font-medium text-[#0F172A]">{opt.label}</p>
                    <p className="text-caption text-[#94A3B8] mt-0.5">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Options — hidden for yesno */}
          {!isYesNo && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-small font-medium text-[#0F172A]">
                  Options * <span className="text-[#94A3B8] font-normal">(min 2, max 20)</span>
                </label>
                <span className="text-caption text-[#94A3B8]">{options.length} / 20</span>
              </div>

              <div className="space-y-2">
                {options.map((value, i) => (
                  <div key={i} className="flex gap-2">
                    <div className="w-6 h-10 flex items-center justify-center shrink-0">
                      <span className="text-caption font-medium text-[#94A3B8]">{i + 1}</span>
                    </div>
                    <input
                      value={value}
                      onChange={(e) => updateOption(i, e.target.value)}
                      placeholder={`Option ${i + 1}`}
                      className={inputClass + ' flex-1'}
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(i)}
                        className="h-10 w-10 flex items-center justify-center border border-[#FECACA] rounded-md text-[#DC2626] hover:bg-[#FEF2F2] transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {optionError && <p className="text-caption text-[#DC2626]">{optionError}</p>}

              {options.length < 20 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="flex items-center gap-1.5 text-small font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors mt-1"
                >
                  <Plus className="w-4 h-4" />
                  Add option
                </button>
              )}
            </div>
          )}

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Start date *</label>
              <input
                type="datetime-local"
                {...register('startAt')}
                className={inputClass}
              />
              {errors.startAt && (
                <p className="text-caption text-[#DC2626]">{errors.startAt.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">End date *</label>
              <input
                type="datetime-local"
                {...register('endAt')}
                className={inputClass}
              />
              {errors.endAt && (
                <p className="text-caption text-[#DC2626]">{errors.endAt.message}</p>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 h-10 px-6 bg-[#2563EB] text-white text-small font-medium rounded-md hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              {isLoading ? 'Creating...' : 'Create Poll'}
            </button>
            <Link
              href="/admin/polls"
              className="h-10 px-4 flex items-center text-small text-[#475569] hover:text-[#0F172A] transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
