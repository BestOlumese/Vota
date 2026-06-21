'use client'
import { useState } from 'react'
import { Link2, Check } from 'lucide-react'

export function ShareButton() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-2 h-9 px-4 border border-[#E2E8F0] rounded-md text-small font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
    >
      {copied
        ? <Check className="w-4 h-4 text-[#16A34A]" />
        : <Link2 className="w-4 h-4" />}
      {copied ? 'Copied!' : 'Copy link'}
    </button>
  )
}
