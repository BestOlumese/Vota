'use client'
import { useState } from 'react'
import { Share2, Check } from 'lucide-react'

type Props = {
  url: string
  variant?: 'dark' | 'light'
}

export function ShareButton({ url, variant = 'dark' }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const el = document.createElement('textarea')
      el.value = url
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const cls =
    variant === 'dark'
      ? 'text-white/80 border-white/20 hover:bg-white/10 hover:text-white'
      : 'text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC] hover:text-[#0F172A]'

  return (
    <button
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 h-8 px-3 text-caption font-medium border rounded-md transition-all ${cls}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
      {copied ? 'Copied!' : 'Share link'}
    </button>
  )
}
