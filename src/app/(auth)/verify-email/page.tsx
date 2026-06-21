'use client'
import { useState } from 'react'
import { Mail, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { useSession, sendVerificationEmail } from '@/lib/auth-client'

export default function VerifyEmailPage() {
  const { data: session } = useSession()
  const [sent, setSent] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleResend = async () => {
    const email = session?.user?.email
    if (!email) return

    setIsLoading(true)
    try {
      await sendVerificationEmail({ email })
      setSent(true)
      toast.success('Verification email sent! Check your inbox.')
    } catch {
      toast.error('Failed to resend email. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="font-semibold text-[22px] text-[#0F2B5B] tracking-tight"
          >
            Vota
          </Link>
        </div>

        {/* Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center">
              <Mail className="w-8 h-8 text-[#2563EB]" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-h2 text-[#0F172A] text-center mb-2">Check your email</h1>
          <p className="text-body text-[#475569] text-center mb-6">
            We sent a verification link to{' '}
            <span className="font-semibold text-[#0F172A]">
              {session?.user?.email ?? 'your email address'}
            </span>
            . Click the link in that email to activate your account.
          </p>

          {/* Steps */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 mb-6 space-y-3">
            {[
              'Open your email inbox',
              'Find the email from Vota',
              'Click "Verify Email Address"',
            ].map((step, i) => (
              <div key={step} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-[#2563EB]">{i + 1}</span>
                </div>
                <span className="text-small text-[#475569]">{step}</span>
              </div>
            ))}
          </div>

          {/* Resend */}
          {sent ? (
            <div className="flex items-center gap-2 justify-center py-2.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md mb-4">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              <p className="text-small text-[#16A34A] font-medium">Email sent — check your inbox</p>
            </div>
          ) : (
            <button
              onClick={handleResend}
              disabled={isLoading}
              className="w-full h-10 bg-white border border-[#E2E8F0] text-[#0F172A] text-sm font-medium rounded-md hover:bg-[#F8FAFC] disabled:opacity-50 disabled:pointer-events-none transition-colors duration-150 mb-4"
            >
              {isLoading ? 'Sending...' : 'Resend verification email'}
            </button>
          )}

          <p className="text-caption text-[#94A3B8] text-center">
            Wrong account?{' '}
            <Link href="/login" className="text-[#2563EB] hover:underline">
              Sign in with a different email
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
