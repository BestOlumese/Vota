'use client'
import { useState } from 'react'
import { Link2, Check } from 'lucide-react'

interface Props {
  slug: string
  /** "slug" = inline path + icon (poll detail page)
   *  "button" = standard bordered button (results page header) */
  variant?: 'slug' | 'button'
}

export function CopyLinkButton({ slug, variant = 'slug' }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const url = `${window.location.origin}/results/${slug}`
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  if (variant === 'button') {
    return (
      <button
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 h-9 px-4 border rounded-md text-small font-medium transition-colors ${
          copied
            ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A]'
            : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
        }`}
      >
        {copied
          ? <Check className="w-3.5 h-3.5" />
          : <Link2 className="w-3.5 h-3.5" />}
        {copied ? 'Copied!' : 'Copy Public Link'}
      </button>
    )
  }

  // slug variant — used on poll detail page under "Public link" label
  return (
    <button
      onClick={handleCopy}
      title="Copy public results link"
      className="group flex items-center gap-2 max-w-full"
    >
      <span className="text-small font-mono text-[#0F172A] truncate">
        /results/{slug}
      </span>
      <span
        className={`shrink-0 w-6 h-6 flex items-center justify-center rounded-md border transition-all ${
          copied
            ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A]'
            : 'border-[#E2E8F0] bg-white text-[#94A3B8] group-hover:text-[#2563EB] group-hover:border-[#BFDBFE]'
        }`}
      >
        {copied
          ? <Check className="w-3.5 h-3.5" />
          : <Link2 className="w-3.5 h-3.5" />}
      </span>
      {copied && (
        <span className="text-caption text-[#16A34A] font-medium shrink-0">Copied!</span>
      )}
    </button>
  )
}
