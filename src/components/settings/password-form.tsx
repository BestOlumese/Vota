'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Loader2, Eye, EyeOff } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword:     z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path:    ['confirmPassword'],
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: 'New password must be different from current password',
    path:    ['newPassword'],
  })

type FormValues = z.infer<typeof schema>

function PasswordInput({
  id,
  placeholder,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { id: string; placeholder: string; error?: string }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          className="w-full h-10 px-3 pr-10 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow"
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] transition-colors"
          tabIndex={-1}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="text-caption text-[#DC2626] mt-1">{error}</p>}
    </div>
  )
}

export function PasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormValues) => {
    const { error } = await authClient.changePassword({
      currentPassword:     data.currentPassword,
      newPassword:         data.newPassword,
      revokeOtherSessions: false,
    })
    if (error) {
      toast.error(error.message ?? 'Failed to change password')
      return
    }
    toast.success('Password updated successfully')
    reset()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label htmlFor="currentPassword" className="block text-small font-medium text-[#0F172A] mb-1.5">
          Current password
        </label>
        <PasswordInput
          id="currentPassword"
          placeholder="Enter current password"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
      </div>

      <div>
        <label htmlFor="newPassword" className="block text-small font-medium text-[#0F172A] mb-1.5">
          New password
        </label>
        <PasswordInput
          id="newPassword"
          placeholder="Min. 8 characters"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-small font-medium text-[#0F172A] mb-1.5">
          Confirm new password
        </label>
        <PasswordInput
          id="confirmPassword"
          placeholder="Repeat new password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 h-10 px-5 bg-[#0F2B5B] text-white text-small font-semibold rounded-md hover:bg-[#1A3B7A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        Update Password
      </button>
    </form>
  )
}
