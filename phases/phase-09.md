# Phase 09 — Admin Dashboard & Analytics
## Vota Voting Platform

> **Prerequisite:** Phase 8 complete. `npm run build` passes with zero errors.
> **References:** `features/admin-dashboard.md`, `concerns/performance-caching.md`

---

## Objective

Build the complete admin analytics dashboard with vote counts, turnout rate, per-poll stats, voter list management, and poll status management controls.

---

## Checklist

- [ ] Admin layout with navy sidebar
- [ ] Dashboard overview page with stat cards
- [ ] Poll list table with all statuses
- [ ] Quick actions (publish draft, view results, delete)
- [ ] Voter list table with verification status
- [ ] Poll analytics summary per poll
- [ ] Turnout metric (voted / total registered)

---

## Step 1 — Admin Layout with Navy Sidebar

```tsx
// src/app/(admin)/layout.tsx
import AdminSidebar from '@/components/admin/admin-sidebar'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || session.user.role !== 'admin') redirect('/login')

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
```

---

## Step 2 — Admin Sidebar Component

```tsx
// src/components/admin/admin-sidebar.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Vote, Users, LayoutDashboard } from 'lucide-react'

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/polls',     label: 'Polls',     icon: Vote },
  { href: '/admin/voters',    label: 'Voters',    icon: Users },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  return (
    <aside className="w-60 bg-[#0F2B5B] flex flex-col h-full flex-shrink-0">
      <div className="px-6 py-5 border-b border-[#1A3B7A]">
        <h1 className="text-white text-h3">Vota</h1>
        <p className="text-[#93C5FD] text-caption mt-0.5">Admin Console</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-small font-medium transition-colors ${active ? 'bg-[#1A3B7A] text-white' : 'text-[#93C5FD] hover:bg-[#1A3B7A] hover:text-white'}`}>
              <Icon className="w-4 h-4" />{label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
```

---

## Step 3 — Admin Dashboard Overview Page

```tsx
// src/app/(admin)/dashboard/page.tsx
import { db } from '@/db'
import { polls, votes, user } from '@/db/schema'
import { count, eq } from 'drizzle-orm'

export default async function AdminDashboard() {
  const [totalPolls] = await db.select({ count: count() }).from(polls)
  const [activePolls] = await db.select({ count: count() }).from(polls).where(eq(polls.status, 'active'))
  const [totalVoters] = await db.select({ count: count() }).from(user).where(eq(user.role, 'voter'))
  const [totalVotes] = await db.select({ count: count() }).from(votes)

  const stats = [
    { label: 'Total Polls',   value: totalPolls.count },
    { label: 'Active Polls',  value: activePolls.count },
    { label: 'Registered Voters', value: totalVoters.count },
    { label: 'Total Votes Cast',  value: totalVotes.count },
  ]

  return (
    <div className="p-6">
      <div className="border-b border-[#E2E8F0] pb-5 mb-6">
        <h1 className="text-h2 text-[#0F172A]">Dashboard</h1>
        <p className="text-small text-[#475569] mt-1">Overview of your Vota platform</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-5">
            <p className="text-label text-[#94A3B8]">{stat.label}</p>
            <p className="text-h1 text-[#0F172A] mt-1">{stat.value.toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

---

## Next Phase

→ Proceed to `phases/phase-010.md`
