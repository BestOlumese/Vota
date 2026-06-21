'use client'
import { useState, useMemo, useTransition } from 'react'
import { Search, ChevronLeft, ChevronRight, Users, ShieldOff, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { toggleBlockUser } from '@/app/admin/voters/actions'

export type VoterRow = {
  id:            string
  name:          string
  email:         string
  emailVerified: boolean
  isBlocked:     boolean
  pollsVoted:    number
  createdAt:     string
}

const PAGE_SIZE = 10

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function VotersTable({ voters }: { voters: VoterRow[] }) {
  const [search, setSearch]   = useState('')
  const [page, setPage]       = useState(1)
  const [pending, startTransition] = useTransition()
  const [loadingId, setLoadingId]  = useState<string | null>(null)

  const filtered = useMemo(() => {
    if (!search.trim()) return voters
    const q = search.toLowerCase()
    return voters.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q)
    )
  }, [voters, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const pageRows   = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleSearch = (v: string) => { setSearch(v); setPage(1) }

  const handleBlock = (voter: VoterRow, block: boolean) => {
    setLoadingId(voter.id)
    startTransition(async () => {
      const result = await toggleBlockUser(voter.id, block)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(block ? `${voter.name} has been suspended` : `${voter.name} has been unblocked`)
      }
      setLoadingId(null)
    })
  }

  if (voters.length === 0) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 bg-[#F1F5F9] rounded-full flex items-center justify-center mb-3">
          <Users className="w-5 h-5 text-[#94A3B8]" />
        </div>
        <h3 className="text-h4 text-[#0F172A] mb-1">No voters yet</h3>
        <p className="text-small text-[#94A3B8]">
          Voters will appear here once they register and verify their email.
        </p>
      </div>
    )
  }

  return (
    <>
      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
        <input
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by name or email…"
          className="w-full h-9 pl-9 pr-4 bg-white border border-[#E2E8F0] rounded-md text-small text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-shadow"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center py-16 text-center">
          <p className="text-h4 text-[#0F172A] mb-1">No results</p>
          <p className="text-small text-[#94A3B8]">No voters match &ldquo;{search}&rdquo;</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden min-w-[600px]">
              <table className="w-full text-small">
                <thead>
                  <tr className="border-b border-[#E2E8F0]">
                    <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Name</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium hidden sm:table-cell">Email</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium">Status</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium hidden md:table-cell">Polls Voted</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium hidden lg:table-cell">Joined</th>
                    <th className="text-left text-label text-[#94A3B8] py-3 px-5 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {pageRows.map((v) => (
                    <tr key={v.id} className={`hover:bg-[#F8FAFC] transition-colors ${v.isBlocked ? 'opacity-60' : ''}`}>
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#0F172A]">{v.name}</p>
                        <p className="text-caption text-[#94A3B8] sm:hidden truncate max-w-[160px]">{v.email}</p>
                      </td>
                      <td className="py-3.5 px-5 text-[#475569] hidden sm:table-cell">{v.email}</td>
                      <td className="py-3.5 px-5">
                        <div className="flex flex-col gap-1">
                          {v.isBlocked ? (
                            <span className="inline-flex items-center text-label px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] w-fit">
                              Suspended
                            </span>
                          ) : v.emailVerified ? (
                            <span className="inline-flex items-center text-label px-2.5 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] w-fit">
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-label px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] w-fit">
                              Pending
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-[#0F172A] hidden md:table-cell">
                        {v.pollsVoted.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5 text-caption text-[#94A3B8] hidden lg:table-cell">
                        {formatDate(v.createdAt)}
                      </td>
                      <td className="py-3.5 px-5">
                        {v.isBlocked ? (
                          <button
                            onClick={() => handleBlock(v, false)}
                            disabled={pending && loadingId === v.id}
                            className="inline-flex items-center gap-1.5 h-7 px-3 bg-[#F0FDF4] border border-[#BBF7D0] text-small text-[#15803D] rounded-md hover:bg-[#DCFCE7] transition-colors disabled:opacity-50"
                          >
                            <ShieldCheck className="w-3 h-3" />
                            Unblock
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBlock(v, true)}
                            disabled={pending && loadingId === v.id}
                            className="inline-flex items-center gap-1.5 h-7 px-3 bg-[#FEF2F2] border border-[#FECACA] text-small text-[#B91C1C] rounded-md hover:bg-[#FEE2E2] transition-colors disabled:opacity-50"
                          >
                            <ShieldOff className="w-3 h-3" />
                            Suspend
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 px-1">
              <p className="text-caption text-[#94A3B8]">
                {filtered.length} voter{filtered.length !== 1 ? 's' : ''} · page {safePage} of {totalPages}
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
                      p === safePage ? 'bg-[#2563EB] text-white' : 'text-[#475569] hover:bg-[#F1F5F9]'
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
