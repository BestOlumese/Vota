'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronDown, Settings, LogOut, ListChecks, LayoutDashboard } from 'lucide-react'
import { useSession, signOut } from '@/lib/auth-client'

export function Navbar() {
  const router = useRouter()
  const { data: session } = useSession()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleSignOut = async () => {
    setDropdownOpen(false)
    await signOut()
    router.push('/')
    router.refresh()
  }

  const initials = session?.user.name
    ? session.user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="shrink-0 flex flex-col leading-tight">
          <span className="font-bold text-[13px] text-[#0F2B5B] tracking-tight">Empowerment Gospel</span>
          <span className="font-bold text-[13px] text-[#0F2B5B] tracking-tight">International</span>
        </Link>

        {/* Right nav items */}
        <div className="ml-auto flex items-center gap-1 shrink-0">
          <Link
            href="/polls"
            className="h-9 px-3 flex items-center text-small font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-md transition-colors"
          >
            Polls
          </Link>

          {session ? (
            <div className="relative ml-1" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 h-9 pl-2 pr-3 rounded-md hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] transition-all duration-150"
              >
                <div className="w-7 h-7 rounded-full bg-[#0F2B5B] flex items-center justify-center shrink-0">
                  <span className="text-[11px] font-bold text-white leading-none">{initials}</span>
                </div>
                <span className="text-small font-medium text-[#0F172A] max-w-[100px] truncate hidden sm:block">
                  {session.user.name.split(' ')[0]}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#94A3B8] transition-transform duration-150 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 top-[calc(100%+6px)] w-56 bg-white border border-[#E2E8F0] rounded-lg py-1 z-50"
                  style={{
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07)',
                  }}
                >
                  <div className="px-3 py-2.5 border-b border-[#E2E8F0]">
                    <p className="text-small font-semibold text-[#0F172A] truncate">
                      {session.user.name}
                    </p>
                    <p className="text-caption text-[#94A3B8] truncate mt-0.5">
                      {session.user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    {(session.user as { role?: string }).role === 'admin' && (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-small text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 shrink-0" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/my-votes"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-small text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                    >
                      <ListChecks className="w-4 h-4 shrink-0" />
                      My Votes
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-small text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                    >
                      <Settings className="w-4 h-4 shrink-0" />
                      Account Settings
                    </Link>
                  </div>

                  <div className="border-t border-[#E2E8F0] py-1">
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-small text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-1">
              <Link
                href="/login"
                className="h-9 px-4 flex items-center text-small font-medium text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="h-9 px-4 flex items-center bg-[#2563EB] text-white text-small font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
