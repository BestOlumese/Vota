import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Minimal header */}
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center">
          <Link href="/" className="block leading-tight">
            <span className="block font-bold text-[13px] text-[#0F2B5B] tracking-tight">Empowerment Gospel</span>
            <span className="block font-bold text-[13px] text-[#0F2B5B] tracking-tight">International</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p
            className="font-bold text-[#E2E8F0] select-none leading-none mb-4"
            style={{ fontSize: '120px' }}
          >
            404
          </p>
          <h1 className="text-h2 text-[#0F172A] mb-3">Page not found</h1>
          <p className="text-body text-[#475569] leading-relaxed mb-8">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved. Double-check the link or head back home.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center h-10 px-6 bg-[#0F2B5B] text-white text-small font-semibold rounded-md hover:bg-[#1A3B7A] transition-colors"
            >
              Back to Home
            </Link>
            <Link
              href="/polls"
              className="inline-flex items-center h-10 px-6 bg-white text-[#475569] text-small font-medium border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] transition-colors"
            >
              Browse Polls
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
