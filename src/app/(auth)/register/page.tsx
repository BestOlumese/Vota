'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, BarChart3, CheckCircle2, Shield } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { signUp } from '@/lib/auth-client'
import { registerSchema } from '@/lib/validations'
import type { z } from 'zod'

type RegisterForm = z.infer<typeof registerSchema>

const FEATURES = [
  { icon: Shield, label: 'Secure & encrypted voting' },
  { icon: BarChart3, label: 'Real-time results & analytics' },
  { icon: CheckCircle2, label: 'One vote per person — enforced' },
]

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true)

    const { error } = await signUp.email({
      name: data.name,
      email: data.email,
      password: data.password,
    })

    if (error) {
      toast.error(error.message ?? 'Registration failed. Please try again.')
      setIsLoading(false)
      return
    }

    toast.success('Account created! Check your email to verify.')
    router.push('/verify-email')
  }

  return (
    <div className="min-h-screen flex">
      {/* ── Left brand panel ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F2B5B] flex-col justify-between p-12 shrink-0">
        <Link href="/" className="block leading-tight">
          <span className="text-white font-bold text-[15px] tracking-tight leading-snug">
            Empowerment Gospel<br />International
          </span>
        </Link>

        <div>
          <h2
            className="font-semibold text-white mb-4"
            style={{ fontSize: '36px', letterSpacing: '-0.02em', lineHeight: '1.2' }}
          >
            Join the<br />congregation —<br />your voice matters
          </h2>
          <p className="text-body text-[#93C5FD] mb-10">
            Create your account and participate<br />in official church elections and polls.
          </p>

          <div className="space-y-4">
            {FEATURES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1A3B7A] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#93C5FD]" />
                </div>
                <span className="text-small text-[#CBD5E1]">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-caption text-white/60">
          © {new Date().getFullYear()} Vota · Empowerment Gospel International
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link
            href="/"
            className="lg:hidden block text-center font-bold text-[14px] leading-tight text-[#0F2B5B] mb-8"
          >
            Empowerment Gospel International
          </Link>

          <h1 className="text-h2 text-[#0F172A] mb-1">Create your account</h1>
          <p className="text-small text-[#475569] mb-8">
            Free to join. Start voting in minutes.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full name */}
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Full name</label>
              <input
                {...register('name')}
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow duration-150"
              />
              {errors.name && (
                <p className="text-caption text-[#DC2626]">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Email address</label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow duration-150"
              />
              {errors.email && (
                <p className="text-caption text-[#DC2626]">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min. 8 characters"
                  className="w-full h-10 px-3 pr-10 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-caption text-[#DC2626]">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm password */}
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Confirm password</label>
              <div className="relative">
                <input
                  {...register('confirmPassword')}
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full h-10 px-3 pr-10 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] transition-colors"
                  tabIndex={-1}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-caption text-[#DC2626]">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 bg-[#2563EB] text-white text-sm font-semibold rounded-md hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-colors duration-150 mt-2"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#E2E8F0] text-center">
            <p className="text-small text-[#475569]">
              Already have an account?{' '}
              <Link href="/login" className="text-[#2563EB] font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
