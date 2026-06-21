import Link from 'next/link'
import { ShieldOff } from 'lucide-react'

export default function BlockedPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
        <div className="w-14 h-14 bg-[#FEF2F2] rounded-full flex items-center justify-center mx-auto mb-5">
          <ShieldOff className="w-7 h-7 text-[#DC2626]" />
        </div>
        <h1 className="text-h2 text-[#0F172A] mb-2">Account Suspended</h1>
        <p className="text-small text-[#475569] leading-relaxed mb-6">
          Your account has been suspended by an administrator.
          If you believe this is a mistake, please contact support.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center h-10 px-6 bg-[#0F2B5B] text-white text-small font-semibold rounded-md hover:bg-[#1A3B7A] transition-colors"
        >
          Back to Login
        </Link>
      </div>
    </div>
  )
}
