'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, BarChart3, CheckCircle2, Shield } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { signIn } from '@/lib/auth-client'
import { loginSchema } from '@/lib/validations'
import type { z } from 'zod'

type LoginForm = z.infer<typeof loginSchema>

const FEATURES = [
  { icon: Shield, label: 'Secure & encrypted voting' },
  { icon: BarChart3, label: 'Real-time results & analytics' },
  { icon: CheckCircle2, label: 'One vote per person — enforced' },
]

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)

    const { error } = await signIn.email({
      email: data.email,
      password: data.password,
      callbackURL: '/polls',
    })

    if (error) {
      toast.error(error.message ?? 'Invalid email or password')
      setIsLoading(false)
      return
    }

    toast.success('Signed in successfully')
    router.push('/polls')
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
            Your voice in<br />every church<br />decision
          </h2>
          <p className="text-body text-[#93C5FD] mb-10">
            The official voting platform for<br />Empowerment Gospel International members.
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

          <h1 className="text-h2 text-[#0F172A] mb-1">Welcome back</h1>
          <p className="text-small text-[#475569] mb-8">
            Sign in to your account to continue
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">
                Email address
              </label>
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

            {/* Password with eye */}
            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 bg-[#2563EB] text-white text-sm font-semibold rounded-md hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-colors duration-150 mt-2"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#E2E8F0] text-center">
            <p className="text-small text-[#475569]">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-[#2563EB] font-medium hover:underline">
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
