'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Plus, Clock, Eye, Pencil, Search, ChevronLeft, ChevronRight } from 'lucide-react'

const STATUS_BADGE: Record<string, string> = {
  draft:    'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]',
  active:   'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]',
  ended:    'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  revealed: 'bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]',
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft', active: 'Active', ended: 'Ended', revealed: 'Results Live',
}

const TYPE_LABEL: Record<string, string> = {
  single: 'Single Choice', multiple: 'Multiple Choice',
  ranked: 'Ranked Choice', yesno: 'Yes / No', rating: 'Rating',
}

const TABS = ['all', 'draft', 'active', 'ended', 'revealed'] as const
type Tab = typeof TABS[number]

const PAGE_SIZE = 10

export type PollRow = {
  id:              string
  title:           string
  description:     string | null
  type:            string
  dbStatus:        string
  effectiveStatus: string
  endAt:           string
  voteCount:       number
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function AdminPollsTable({ polls }: { polls: PollRow[] }) {
  const [activeTab, setActiveTab] = useState<Tab>('all')
  const [search, setSearch]       = useState('')
  const [page, setPage]           = useState(1)

  const resetPage = () => setPage(1)

  const afterTab = useMemo(
    () => activeTab === 'all' ? polls : polls.filter((p) => p.effectiveStatus === activeTab),
    [polls, activeTab]
  )

  const afterSearch = useMemo(() => {
    if (!search.trim()) return afterTab
    const q = search.toLowerCase()
    return afterTab.filter((p) => p.title.toLowerCase().includes(q))
  }, [afterTab, search])

  const totalPages = Math.max(1, Math.ceil(afterSearch.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const pageRows   = afterSearch.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleTabChange = (tab: Tab) => { setActiveTab(tab); resetPage() }
  const handleSearch    = (v: string) => { setSearch(v); resetPage() }

  return (
    <>
      {/* Search bar */}
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
        <input
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search polls by title…"
          className="w-full h-9 pl-9 pr-4 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow"
        />
      </div>

      {/* JS-state tabs */}
      <div className="flex gap-1 p-1 bg-[#F1F5F9] rounded-lg w-fit mb-6 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTabChange(tab)}
            className={`h-8 px-4 rounded-md text-small font-medium whitespace-nowrap transition-all duration-150 flex items-center ${
              activeTab === tab
                ? 'bg-white text-[#0F172A] shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {tab === 'all' ? 'All' : STATUS_LABEL[tab]}
            <span
              className={`ml-1.5 text-caption px-1.5 py-0.5 rounded-full ${
                activeTab === tab ? 'bg-[#F1F5F9] text-[#475569]' : 'bg-[#E2E8F0] text-[#94A3B8]'
              }`}
            >
              {tab === 'all' ? polls.length : polls.filter((p) => p.effectiveStatus === tab).length}
            </span>
          </button>
        ))}
      </div>

      {afterSearch.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-20 text-center">
          <div className="w-12 h-12 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-3">
            <Plus className="w-5 h-5 text-[#94A3B8]" />
          </div>
          <h3 className="text-h4 text-[#0F172A] mb-1">
            {search ? 'No matching polls' : 'No polls yet'}
          </h3>
          <p className="text-small text-[#94A3B8] mb-5">
            {search
              ? `No polls match "${search}"`
              : activeTab === 'all'
                ? 'Create your first poll to get started'
                : `No ${STATUS_LABEL[activeTab]?.toLowerCase() ?? activeTab} polls`}
          </p>
          {activeTab === 'all' && !search && (
            <Link
              href="/admin/polls/new"
              className="inline-flex items-center gap-2 h-9 px-4 bg-[#2563EB] text-white text-small font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Poll
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden min-w-[560px]">
              <table className="w-full text-small">
              <thead>
                <tr className="border-b border-[#E2E8F0]">
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Poll</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium hidden sm:table-cell">Type</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Status</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Votes</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium hidden md:table-cell">End Date</th>
                  <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {pageRows.map((poll) => (
                  <tr key={poll.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="text-body font-medium text-[#0F172A] max-w-xs truncate">{poll.title}</p>
                      {poll.description && (
                        <p className="text-caption text-[#94A3B8] truncate max-w-xs mt-0.5">{poll.description}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-5 hidden sm:table-cell">
                      <span className="text-caption text-[#475569]">{TYPE_LABEL[poll.type] ?? poll.type}</span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center text-label px-2.5 py-0.5 rounded-full ${STATUS_BADGE[poll.effectiveStatus] ?? STATUS_BADGE.draft}`}>
                        {poll.effectiveStatus === 'ended' && poll.dbStatus === 'active' && (
                          <span title="Status not yet updated in DB" className="mr-1">⚠</span>
                        )}
                        {STATUS_LABEL[poll.effectiveStatus] ?? poll.effectiveStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-body text-[#0F172A]">
                      {poll.voteCount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-5 hidden md:table-cell">
                      <span className="flex items-center gap-1 text-caption text-[#94A3B8]">
                        <Clock className="w-3 h-3" />
                        {formatDate(poll.endAt)}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/polls/${poll.id}`}
                          className="inline-flex items-center gap-1.5 h-7 px-3 bg-white border border-[#E2E8F0] text-small text-[#475569] rounded-md hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </Link>
                        {poll.dbStatus === 'draft' && (
                          <Link
                            href={`/admin/polls/${poll.id}/edit`}
                            className="inline-flex items-center gap-1.5 h-7 px-3 bg-white border border-[#E2E8F0] text-small text-[#475569] rounded-md hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>

          {/* Pagination footer */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 px-1">
              <p className="text-caption text-[#94A3B8]">
                {afterSearch.length} poll{afterSearch.length !== 1 ? 's' : ''} · page {safePage} of {totalPages}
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
        </>
      )}
    </>
  )
}
