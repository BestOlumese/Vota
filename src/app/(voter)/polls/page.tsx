'use client'
import { useMemo, useState } from 'react'
import {
  Search, Filter, ArrowUpDown, Clock, Users, ChevronRight,
  ChevronLeft, Loader2, CheckCircle2,
} from 'lucide-react'
import Link from 'next/link'
import { usePolls, type PollListItem } from '@/hooks/use-polls'

const STATUS_TABS = ['All', 'Active', 'Ended', 'Results Live'] as const
type StatusTab = typeof STATUS_TABS[number]

const SORT_OPTIONS = [
  { value: 'ending-soonest', label: 'Ending Soonest' },
  { value: 'newest',         label: 'Newest First'   },
  { value: 'oldest',         label: 'Oldest First'   },
] as const

const POLL_TYPE_OPTIONS = [
  { value: 'all',      label: 'All Types'       },
  { value: 'single',   label: 'Single Choice'   },
  { value: 'multiple', label: 'Multiple Choice' },
  { value: 'yesno',    label: 'Yes / No'        },
  { value: 'rating',   label: 'Rating'          },
  { value: 'ranked',   label: 'Ranked'          },
] as const

const STATUS_BADGE: Record<string, string> = {
  active:   'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]',
  ended:    'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  revealed: 'bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]',
  draft:    'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]',
}

const STATUS_LABEL: Record<string, string> = {
  active: 'Active', ended: 'Ended', revealed: 'Results Live', draft: 'Draft',
}

const TAB_TO_STATUS: Record<StatusTab, string | undefined> = {
  'All':          undefined,
  'Active':       'active',
  'Ended':        'ended',
  'Results Live': 'revealed',
}

function formatDeadline(iso: string, status: string): string {
  const date = new Date(iso)
  const now  = new Date()
  const diff = date.getTime() - now.getTime()
  if (status !== 'active' || diff < 0) {
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  const days  = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  if (days === 0 && hours === 0) return 'less than an hour'
  if (days === 0) return `${hours}h`
  if (days === 1) return '1 day'
  return `${days} days`
}

function PollCard({ poll }: { poll: PollListItem }) {
  const isVotable  = poll.status === 'active' && new Date(poll.endAt) > new Date()
  const hasResults = poll.status === 'revealed'

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col gap-4 hover:border-[#CBD5E1] hover:shadow-sm transition-all duration-150">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <span className={`text-label px-2.5 py-0.5 rounded-full ${STATUS_BADGE[poll.status]}`}>
              {STATUS_LABEL[poll.status] ?? poll.status}
            </span>
            {poll.hasVoted && (
              <span className="text-label px-2.5 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
                Voted
              </span>
            )}
          </div>
          <h3 className="text-h4 text-[#0F172A] leading-snug line-clamp-2">{poll.title}</h3>
          {poll.description && (
            <p className="text-small text-[#475569] mt-1.5 line-clamp-2 leading-relaxed">
              {poll.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center h-5 px-2 bg-[#F1F5F9] rounded text-[10px] font-semibold text-[#475569] uppercase tracking-wider">
          {poll.type === 'yesno' ? 'Yes / No' : poll.type}
        </span>
        <span className="flex items-center gap-1 text-caption text-[#94A3B8]">
          <Clock className="w-3 h-3" />
          {poll.status === 'active'
            ? `Ends in ${formatDeadline(poll.endAt, poll.status)}`
            : `Ended ${formatDeadline(poll.endAt, poll.status)}`}
        </span>
        <span className="flex items-center gap-1 text-caption text-[#94A3B8]">
          <Users className="w-3 h-3" />
          {poll.voteCount.toLocaleString()} vote{poll.voteCount !== 1 ? 's' : ''}
        </span>
      </div>

      {isVotable && !poll.hasVoted ? (
        <Link
          href={`/polls/${poll.id}/vote`}
          className="mt-auto flex items-center justify-center gap-1.5 h-9 bg-[#2563EB] text-white text-small font-semibold rounded-md hover:bg-[#1D4ED8] transition-colors duration-150"
        >
          Vote Now
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      ) : isVotable && poll.hasVoted ? (
        <Link
          href={`/polls/${poll.id}`}
          className="mt-auto flex items-center justify-center gap-1.5 h-9 bg-[#F0FDF4] text-[#15803D] text-small font-semibold border border-[#BBF7D0] rounded-md hover:bg-[#DCFCE7] transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          You&apos;ve voted · View poll
        </Link>
      ) : hasResults ? (
        <Link
          href={`/polls/${poll.id}`}
          className="mt-auto flex items-center justify-center gap-1.5 h-9 bg-[#F0F9FF] text-[#0369A1] text-small font-semibold border border-[#BAE6FD] rounded-md hover:bg-[#E0F2FE] transition-colors duration-150"
        >
          View Results
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      ) : (
        <div className="mt-auto flex items-center justify-center h-9 bg-[#F8FAFC] text-[#94A3B8] text-small font-medium border border-[#E2E8F0] rounded-md">
          Results Pending
        </div>
      )}
    </div>
  )
}

function Pagination({
  page, totalPages, onChange,
}: {
  page: number
  totalPages: number
  onChange: (p: number) => void
}) {
  if (totalPages <= 1) return null

  const pages: (number | '…')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3)  pages.push('…')
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
    if (page < totalPages - 2) pages.push('…')
    pages.push(totalPages)
  }

  const btn = (label: React.ReactNode, target: number, disabled?: boolean, active?: boolean) => (
    <button
      key={`${label}-${target}`}
      onClick={() => !disabled && onChange(target)}
      disabled={disabled}
      className={`h-8 min-w-8 px-2 rounded-md text-small font-medium transition-colors ${
        active
          ? 'bg-[#2563EB] text-white'
          : disabled
            ? 'text-[#CBD5E1] cursor-not-allowed'
            : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="flex items-center justify-center gap-1 mt-10">
      {btn(<ChevronLeft className="w-4 h-4" />, page - 1, page <= 1)}
      {pages.map((p, i) =>
        p === '…'
          ? <span key={`ellipsis-${i}`} className="px-1 text-[#94A3B8] text-small">…</span>
          : btn(p, p, false, p === page)
      )}
      {btn(<ChevronRight className="w-4 h-4" />, page + 1, page >= totalPages)}
    </div>
  )
}

export default function PollsPage() {
  // Server-fetched dimensions (status + sort drive the API page)
  const [activeTab, setActiveTab] = useState<StatusTab>('All')
  const [sort, setSort]           = useState('ending-soonest')
  const [page, setPage]           = useState(1)

  // Client-side JS filters applied on top of the current page
  const [typeFilter, setTypeFilter] = useState('all')
  const [query, setQuery]           = useState('')

  const status = TAB_TO_STATUS[activeTab]

  const { data: response, isPending, isError } = usePolls({ page, status, sort })

  const allPolls   = response?.data      ?? []
  const totalPages = response?.totalPages ?? 0

  const resetPage = (fn: () => void) => { fn(); setPage(1) }

  const filtered = useMemo(() => {
    let list = allPolls
    if (typeFilter !== 'all') list = list.filter((p) => p.type === typeFilter)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false)
      )
    }
    return list
  }, [allPolls, typeFilter, query])

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-h1 text-[#0F172A]">Browse Polls</h1>
        <p className="text-small text-[#475569] mt-1">Find and participate in open polls</p>
      </div>

      {/* Search + filters row */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search polls by name…"
            className="w-full h-10 pl-9 pr-4 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow duration-150"
          />
        </div>

        <div className="relative shrink-0">
          <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8] pointer-events-none" />
          <select
            value={sort}
            onChange={(e) => resetPage(() => setSort(e.target.value))}
            className="h-10 pl-8 pr-8 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent appearance-none cursor-pointer"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#94A3B8]">▾</div>
        </div>

        <div className="relative shrink-0">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8] pointer-events-none" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 pl-8 pr-8 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent appearance-none cursor-pointer"
          >
            {POLL_TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#94A3B8]">▾</div>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 p-1 bg-[#F1F5F9] rounded-lg mb-8 w-fit overflow-x-auto">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => resetPage(() => setActiveTab(tab))}
            className={`h-8 px-4 rounded-md text-small font-medium whitespace-nowrap transition-all duration-150 ${
              activeTab === tab
                ? 'bg-white text-[#0F172A] shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      {isPending ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 animate-spin text-[#94A3B8]" />
        </div>
      ) : isError ? (
        <div className="bg-white border border-[#FECACA] rounded-xl flex flex-col items-center justify-center py-16 text-center">
          <p className="text-h4 text-[#B91C1C]">Failed to load polls</p>
          <p className="text-small text-[#94A3B8] mt-1">Please refresh the page to try again</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-4">
            <Filter className="w-6 h-6 text-[#94A3B8]" />
          </div>
          <h3 className="text-h4 text-[#0F172A] mb-1">No polls found</h3>
          <p className="text-small text-[#94A3B8] max-w-xs leading-relaxed">
            {activeTab === 'All'
              ? 'There are no polls available yet. Check back soon.'
              : `There are no ${activeTab.toLowerCase()} polls right now.`}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((poll) => <PollCard key={poll.id} poll={poll} />)}
          </div>
          {/* Only show server pagination when not JS-filtering (to avoid confusing "page 2 of 2 but only 1 card") */}
          {!query && typeFilter === 'all' && (
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          )}
          {(query || typeFilter !== 'all') && totalPages > 1 && (
            <p className="text-center text-caption text-[#94A3B8] mt-8">
              Filtering within page {page} of {totalPages} — clear filters to browse all pages
            </p>
          )}
        </>
      )}
    </div>
  )
}
