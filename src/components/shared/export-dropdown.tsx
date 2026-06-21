'use client'
import { useState, useRef, useEffect } from 'react'
import { Download, ChevronDown, FileText, Table2 } from 'lucide-react'

export function ExportDropdown({ pollId }: { pollId: string }) {
  const [open, setOpen] = useState(false)
  const ref  = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 h-9 px-4 border border-[#E2E8F0] rounded-md text-small text-[#475569] bg-white hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        Export
        <ChevronDown className={`w-3.5 h-3.5 text-[#94A3B8] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-[calc(100%+6px)] w-44 bg-white border border-[#E2E8F0] rounded-lg py-1 z-50"
          style={{ boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07)' }}
        >
          <a
            href={`/api/export/${pollId}/pdf`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 text-small text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
          >
            <FileText className="w-4 h-4 shrink-0 text-[#DC2626]" />
            Download PDF
          </a>
          <a
            href={`/api/export/${pollId}/excel`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 text-small text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
          >
            <Table2 className="w-4 h-4 shrink-0 text-[#16A34A]" />
            Download Excel
          </a>
        </div>
      )}
    </div>
  )
}
