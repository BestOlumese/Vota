'use client'
import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, ListChecks, Users, LogOut, Menu, X, BarChart3, Settings } from 'lucide-react'
import { useSession, signOut } from '@/lib/auth-client'

const NAV_ITEMS = [
  { href: '/admin/dashboard',  icon: LayoutDashboard, label: 'Dashboard'  },
  { href: '/admin/polls',      icon: ListChecks,      label: 'Polls'      },
  { href: '/admin/voters',     icon: Users,           label: 'Voters'     },
  { href: '/admin/analytics',  icon: BarChart3,       label: 'Analytics'  },
  { href: '/admin/settings',   icon: Settings,        label: 'Settings'   },
]

function SidebarContent({ onNavClick }: { onNavClick?: () => void }) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session } = useSession()

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
    router.refresh()
  }

  const initials = session?.user.name
    ? session.user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <div className="flex flex-col h-full bg-[#0F2B5B] overflow-y-auto">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <Link href="/admin/dashboard" className="block leading-tight" onClick={onNavClick}>
            <span className="text-white font-bold text-[12px] tracking-tight leading-tight">
              Empowerment Gospel<br />International
            </span>
          </Link>
          <p className="text-[11px] font-medium text-[#93C5FD] uppercase tracking-widest mt-1">
            Admin Console
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavClick}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-small font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-[#1A3B7A] text-white'
                  : 'text-[#93C5FD] hover:bg-[#1A3B7A] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User + sign out */}
      <div className="px-3 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-7 h-7 rounded-full bg-[#1A3B7A] flex items-center justify-center shrink-0">
            <span className="text-[11px] font-bold text-white leading-none">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-small font-medium text-white truncate">{session?.user.name ?? '—'}</p>
            <p className="text-[10px] text-[#93C5FD]">Administrator</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-small text-[#93C5FD] hover:bg-[#1A3B7A] hover:text-white transition-colors duration-150"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign Out
        </button>
      </div>
    </div>
  )
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar — fixed height, never grows */}
      <aside className="hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col h-full">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Mobile sidebar — slides in */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 flex flex-col transition-transform duration-200 ease-in-out lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent onNavClick={closeSidebar} />
        <button
          onClick={closeSidebar}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </aside>

      {/* Main content — scrolls independently */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#F8FAFC]">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center gap-3 bg-[#0F2B5B] px-4 py-3 border-b border-white/10 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-8 h-8 flex items-center justify-center rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-white font-semibold text-[18px] tracking-tight">Vota</span>
          <span className="text-[11px] font-medium text-[#93C5FD] uppercase tracking-widest ml-1">
            Admin
          </span>
        </div>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
