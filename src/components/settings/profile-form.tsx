'use client'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2, Lock } from 'lucide-react'
import { authClient, useSession } from '@/lib/auth-client'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
})
type FormValues = z.infer<typeof schema>

export function ProfileForm() {
  const router = useRouter()
  const { data: session } = useSession()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  })

  // Populate once session loads
  useEffect(() => {
    if (session?.user.name) reset({ name: session.user.name })
  }, [session?.user.name, reset])

  const onSubmit = async (data: FormValues) => {
    const { error } = await authClient.updateUser({ name: data.name })
    if (error) {
      toast.error(error.message ?? 'Failed to update name')
      return
    }
    toast.success('Name updated')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Email — read only */}
      <div>
        <label className="block text-small font-medium text-[#0F172A] mb-1.5">
          Email address
        </label>
        <div className="relative">
          <input
            readOnly
            value={session?.user.email ?? ''}
            className="w-full h-10 px-3 pr-10 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-small text-[#94A3B8] cursor-not-allowed"
          />
          <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#CBD5E1]" />
        </div>
        <p className="text-caption text-[#94A3B8] mt-1">Email cannot be changed.</p>
      </div>

      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-small font-medium text-[#0F172A] mb-1.5">
          Full name
        </label>
        <input
          id="name"
          {...register('name')}
          placeholder="Your full name"
          className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow"
        />
        {errors.name && (
          <p className="text-caption text-[#DC2626] mt-1">{errors.name.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !isDirty}
        className="inline-flex items-center gap-2 h-10 px-5 bg-[#2563EB] text-white text-small font-semibold rounded-md hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        Save Changes
      </button>
    </form>
  )
}
