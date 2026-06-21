'use client'
import { useState, useMemo } from 'react'
import {
  CheckCircle2, Clock, BarChart3, ChevronRight,
  Loader2, Search, ChevronLeft, ArrowUpDown,
} from 'lucide-react'
import Link from 'next/link'
import { useMyVotes, type MyVoteItem, type MyVoteResult } from '@/hooks/use-polls'

// ─── constants ───────────────────────────────────────────────────────────────

const STATUS_BADGE: Record<string, string> = {
  active:   'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]',
  ended:    'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  revealed: 'bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]',
}
const STATUS_LABEL: Record<string, string> = {
  active: 'Active', ended: 'Ended', revealed: 'Results Live',
}
const TYPE_LABEL: Record<string, string> = {
  single: 'Single Choice', multiple: 'Multiple Choice',
  ranked: 'Ranked Choice', yesno: 'Yes / No', rating: 'Rating',
}
const TYPE_COLOR: Record<string, string> = {
  single:   'bg-[#EEF2FF] text-[#4338CA]',
  multiple: 'bg-[#FFF7ED] text-[#C2410C]',
  ranked:   'bg-[#F0FDF4] text-[#15803D]',
  yesno:    'bg-[#FDF4FF] text-[#7E22CE]',
  rating:   'bg-[#FFFBEB] text-[#B45309]',
}

const STATUS_TABS = [
  { key: 'all',      label: 'All'          },
  { key: 'active',   label: 'Active'       },
  { key: 'ended',    label: 'Ended'        },
  { key: 'revealed', label: 'Results Live' },
] as const

const PAGE_SIZE = 6

// ─── helpers ─────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

// ─── sub-components ──────────────────────────────────────────────────────────

function ResultBar({ optionText, percentage, isYourChoice }: MyVoteResult) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {isYourChoice && (
            <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0" />
          )}
          <span
            className={`text-small truncate ${
              isYourChoice ? 'font-semibold text-[#0F172A]' : 'text-[#475569]'
            }`}
          >
            {optionText}
          </span>
          {isYourChoice && (
            <span className="shrink-0 text-[10px] font-semibold text-[#2563EB] bg-[#EFF6FF] px-1.5 py-0.5 rounded">
              Your vote
            </span>
          )}
        </div>
        <span className="shrink-0 text-small font-semibold text-[#0F172A]">{percentage}%</span>
      </div>
      <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${isYourChoice ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function VoteCard({ vote }: { vote: MyVoteItem }) {
  const choiceLabel = vote.yourChoices.join(', ')
  const typeBadge = TYPE_COLOR[vote.pollType] ?? 'bg-[#F1F5F9] text-[#475569]'

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
      {/* Card header */}
      <div className="p-5 pb-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${typeBadge}`}>
                {TYPE_LABEL[vote.pollType] ?? vote.pollType}
              </span>
            </div>
            <h3 className="text-body font-semibold text-[#0F172A] leading-snug line-clamp-2">
              {vote.pollTitle}
            </h3>
            <div className="flex items-center gap-1 text-caption text-[#94A3B8] mt-1.5">
              <Clock className="w-3 h-3" />
              Voted {formatDate(vote.votedAt)}
            </div>
          </div>
          <span className={`shrink-0 text-label px-2.5 py-0.5 rounded-full ${STATUS_BADGE[vote.pollStatus]}`}>
            {STATUS_LABEL[vote.pollStatus] ?? vote.pollStatus}
          </span>
        </div>

        {/* Your choice */}
        <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
          <span className="text-small text-[#475569] truncate">
            You voted: <span className="font-semibold text-[#0F172A]">{choiceLabel}</span>
          </span>
        </div>
      </div>

      {/* Results / status section */}
      {vote.pollStatus === 'revealed' && vote.results ? (
        <div className="border-t border-[#E2E8F0] px-5 py-4 space-y-3 bg-[#FAFBFC]">
          <p className="text-label font-semibold text-[#94A3B8] uppercase tracking-wide">Results</p>
          {vote.results.map((r) => (
            <ResultBar key={r.optionId} {...r} />
          ))}
          <Link
            href={`/polls/${vote.pollId}`}
            className="inline-flex items-center gap-1 text-small font-medium text-[#0369A1] hover:underline pt-1"
          >
            Full results <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : vote.pollStatus === 'ended' ? (
        <div className="border-t border-[#E2E8F0] px-5 py-3 flex items-center gap-2 text-small text-[#94A3B8] bg-[#FAFBFC]">
          <BarChart3 className="w-3.5 h-3.5" />
          Results will be announced soon
        </div>
      ) : (
        <div className="border-t border-[#E2E8F0] px-5 py-3 flex items-center gap-2 text-small text-[#94A3B8] bg-[#FAFBFC]">
          <BarChart3 className="w-3.5 h-3.5" />
          Results hidden while voting is open
        </div>
      )}
    </div>
  )
}

// ─── main page ───────────────────────────────────────────────────────────────

export default function MyVotesPage() {
  const { data: votes = [], isPending, isError } = useMyVotes()

  const [activeTab, setActiveTab] = useState<string>('all')
  const [search,    setSearch]    = useState('')
  const [sort,      setSort]      = useState<'newest' | 'oldest'>('newest')
  const [typeFilter, setTypeFilter] = useState('all')
  const [page, setPage] = useState(1)

  const resetPage = () => setPage(1)

  // Tab counts (not affected by search/type/sort — only the raw data)
  const tabCounts = useMemo(() => {
    const c: Record<string, number> = { all: votes.length }
    for (const v of votes) c[v.pollStatus] = (c[v.pollStatus] ?? 0) + 1
    return c
  }, [votes])

  // Unique poll types in the data
  const availableTypes = useMemo(
    () => [...new Set(votes.map((v) => v.pollType))],
    [votes]
  )

  // Filtered + sorted list
  const filtered = useMemo(() => {
    let list = votes.slice()

    if (activeTab !== 'all')
      list = list.filter((v) => v.pollStatus === activeTab)

    if (typeFilter !== 'all')
      list = list.filter((v) => v.pollType === typeFilter)

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((v) => v.pollTitle.toLowerCase().includes(q))
    }

    list.sort((a, b) => {
      const diff = new Date(b.votedAt).getTime() - new Date(a.votedAt).getTime()
      return sort === 'newest' ? diff : -diff
    })

    return list
  }, [votes, activeTab, typeFilter, search, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const pageVotes  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const hasActiveFilters = search.trim() || typeFilter !== 'all'

  if (isPending) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-6 h-6 animate-spin text-[#94A3B8]" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="bg-white border border-[#FECACA] rounded-xl flex items-center justify-center py-16">
          <p className="text-small text-[#B91C1C]">Failed to load your votes. Please refresh.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Page header */}
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-h1 text-[#0F172A] font-bold">My Votes</h1>
          <p className="text-small text-[#475569] mt-1">
            {votes.length === 0
              ? 'Polls you\'ve participated in'
              : `${votes.length} poll${votes.length !== 1 ? 's' : ''} voted`}
          </p>
        </div>
      </div>

      {votes.length === 0 ? (
        /* Empty state */
        <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-4">
            <BarChart3 className="w-7 h-7 text-[#94A3B8]" />
          </div>
          <h3 className="text-h4 text-[#0F172A] mb-1">No votes yet</h3>
          <p className="text-small text-[#94A3B8] max-w-xs leading-relaxed">
            You haven&apos;t voted in any polls yet. Browse available polls to get started.
          </p>
          <Link
            href="/polls"
            className="mt-6 inline-flex items-center h-9 px-5 text-small font-medium text-[#2563EB] border border-[#BFDBFE] bg-[#EFF6FF] rounded-md hover:bg-[#DBEAFE] transition-colors"
          >
            Browse Polls
          </Link>
        </div>
      ) : (
        <>
          {/* Search + Sort + Type row */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); resetPage() }}
                placeholder="Search by poll name…"
                className="w-full h-9 pl-9 pr-4 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow"
              />
            </div>

            <div className="flex gap-2 shrink-0">
              {/* Sort */}
              <div className="relative">
                <ArrowUpDown className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8] pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value as 'newest' | 'oldest'); resetPage() }}
                  className="h-9 pl-8 pr-8 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] appearance-none cursor-pointer"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>

              {/* Type filter — only show if more than one type in data */}
              {availableTypes.length > 1 && (
                <select
                  value={typeFilter}
                  onChange={(e) => { setTypeFilter(e.target.value); resetPage() }}
                  className="h-9 px-3 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] appearance-none cursor-pointer"
                >
                  <option value="all">All types</option>
                  {availableTypes.map((t) => (
                    <option key={t} value={t}>{TYPE_LABEL[t] ?? t}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Status tabs */}
          <div className="flex gap-1 p-1 bg-[#F1F5F9] rounded-lg w-fit mb-6 overflow-x-auto">
            {STATUS_TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => { setActiveTab(key); resetPage() }}
                className={`h-8 px-4 rounded-md text-small font-medium whitespace-nowrap transition-all duration-150 flex items-center gap-1.5 ${
                  activeTab === key
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {label}
                <span
                  className={`text-caption px-1.5 py-0.5 rounded-full ${
                    activeTab === key ? 'bg-[#F1F5F9] text-[#475569]' : 'bg-[#E2E8F0] text-[#94A3B8]'
                  }`}
                >
                  {tabCounts[key] ?? 0}
                </span>
              </button>
            ))}
          </div>

          {/* Cards or empty filter state */}
          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-16 text-center">
              <div className="w-10 h-10 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-3">
                <Search className="w-4 h-4 text-[#94A3B8]" />
              </div>
              <h3 className="text-h4 text-[#0F172A] mb-1">No matches</h3>
              <p className="text-small text-[#94A3B8]">
                {search ? `No votes matching "${search}"` : 'No votes in this category'}
              </p>
            </div>
          ) : (
            <>
              {hasActiveFilters && (
                <p className="text-caption text-[#94A3B8] mb-3">
                  {filtered.length} result{filtered.length !== 1 ? 's' : ''}
                </p>
              )}

              <div className="flex flex-col gap-4">
                {pageVotes.map((vote) => (
                  <VoteCard key={vote.voteId} vote={vote} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && !hasActiveFilters && (
                <div className="flex items-center justify-between mt-6">
                  <p className="text-caption text-[#94A3B8]">
                    Page {safePage} of {totalPages} · {filtered.length} votes
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={safePage <= 1}
                      className="h-8 w-8 flex items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] disabled:text-[#CBD5E1] disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`h-8 w-8 flex items-center justify-center rounded-md text-small font-medium transition-colors ${
                          p === safePage
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#475569] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage >= totalPages}
                      className="h-8 w-8 flex items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] disabled:text-[#CBD5E1] disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* When filters are active, pagination hides — show hint */}
              {totalPages > 1 && hasActiveFilters && (
                <p className="text-caption text-[#94A3B8] mt-4 text-center">
                  Clear filters to enable pagination
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
