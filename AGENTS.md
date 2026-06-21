# AGENTS.md — Vota Voting Platform
## Master AI Instruction File — Read This FIRST Before Writing Any Code

> **This file is the single source of truth. If something here conflicts with what you think you know, this file wins. Do not guess. Do not hallucinate APIs. Do not use patterns from older Next.js versions.**

---

## 1. Project Identity

| Field | Value |
|---|---|
| App name | **Vota** |
| Tagline | Clean digital voting for every occasion |
| Type | Single-admin web-based polling platform |
| Client | Samba Gabriel — Empowerment Gospel International |
| Developer | Edrian Bass |
| Status | Active development |

---

## 2. Tech Stack — Exact Versions (Never Deviate)

```json
{
  "next": "^16.2.7",
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "better-auth": "^1.6.19",
  "drizzle-orm": "latest",
  "drizzle-kit": "latest",
  "@neondatabase/serverless": "latest",
  "@tanstack/react-query": "^5.101.0",
  "zustand": "^5.0.14",
  "inngest": "latest",
  "resend": "latest",
  "@react-email/components": "latest",
  "react-email": "latest",
  "recharts": "latest",
  "jspdf": "latest",
  "jspdf-autotable": "latest",
  "xlsx": "latest",
  "zod": "latest",
  "react-hook-form": "latest",
  "@hookform/resolvers": "latest"
}
```

```json
{
  "devDependencies": {
    "drizzle-kit": "latest",
    "typescript": "^5.1.0",
    "tailwindcss": "latest",
    "@tailwindcss/postcss": "latest",
    "shadcn": "latest"
  }
}
```

**Package manager:** `npm`
**Node version:** `>=20.9.0` (required by Next.js 16)
**Deploy target:** Vercel

---

## 3. Critical Next.js 16 Facts — Do Not Get These Wrong

### 3.1 middleware.ts is DEAD. Use proxy.ts

```typescript
// ✅ CORRECT — proxy.ts (root level, NOT src/)
import { NextRequest, NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  // session check + redirect logic here
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/polls/:path*'],
}
```

```typescript
// ❌ WRONG — Do NOT create middleware.ts
export function middleware(request: NextRequest) { ... } // This is dead in Next.js 16
```

### 3.2 Async params — Always await them

```typescript
// ✅ CORRECT
export default async function PollPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
}

// ❌ WRONG
export default function PollPage({ params }: { params: { id: string } }) {
  const { id } = params // This breaks in Next.js 16
}
```

### 3.3 Caching is OPT-IN — Nothing is cached by default

```typescript
// ✅ CORRECT — explicit cache opt-in
async function getPollResults(pollId: string) {
  'use cache'
  // This function's return value is now cached
}

// ❌ WRONG — do not use unstable_cache (deprecated in Next.js 16)
import { unstable_cache } from 'next/cache' // REMOVED
```

### 3.4 Cookies and Headers are async

```typescript
// ✅ CORRECT
import { cookies, headers } from 'next/headers'

const cookieStore = await cookies()
const headersList = await headers()
```

---

## 4. Project Folder Structure — Follow Exactly

```
vota/
├── AGENTS.md                    ← This file
├── STYLES.md                    ← Design system rules
├── phases/                      ← Build phases (read before coding)
│   ├── phase-01.md
│   ├── phase-02.md
│   └── ... (12 total)
├── features/                    ← Feature-specific instructions
│   ├── poll-management.md
│   ├── voting-engine.md
│   └── ...
├── concerns/                    ← Cross-cutting concerns
│   ├── security-auth.md
│   ├── performance-caching.md
│   └── ...
├── drizzle.config.ts
├── proxy.ts                     ← NOT middleware.ts
├── next.config.ts
├── postcss.config.mjs
├── components.json              ← shadcn/ui config
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── (auth)/
    │   │   ├── login/
    │   │   │   └── page.tsx
    │   │   ├── register/
    │   │   │   └── page.tsx
    │   │   └── verify-email/
    │   │       └── page.tsx
    │   ├── (admin)/
    │   │   ├── layout.tsx
    │   │   ├── dashboard/
    │   │   │   └── page.tsx
    │   │   ├── polls/
    │   │   │   ├── page.tsx
    │   │   │   ├── new/
    │   │   │   │   └── page.tsx
    │   │   │   └── [id]/
    │   │   │       ├── page.tsx
    │   │   │       ├── edit/
    │   │   │       │   └── page.tsx
    │   │   │       └── results/
    │   │   │           └── page.tsx
    │   │   └── voters/
    │   │       └── page.tsx
    │   ├── (voter)/
    │   │   ├── layout.tsx
    │   │   ├── polls/
    │   │   │   ├── page.tsx
    │   │   │   └── [id]/
    │   │   │       ├── page.tsx
    │   │   │       └── vote/
    │   │   │           └── page.tsx
    │   │   └── my-votes/
    │   │       └── page.tsx
    │   ├── results/
    │   │   └── [slug]/
    │   │       └── page.tsx      ← Public shareable result page
    │   └── api/
    │       ├── auth/
    │       │   └── [...all]/
    │       │       └── route.ts  ← Better Auth handler
    │       └── inngest/
    │           └── route.ts      ← Inngest handler
    ├── components/
    │   ├── ui/                   ← shadcn/ui components (auto-generated)
    │   ├── admin/                ← Admin-only components
    │   ├── voter/                ← Voter-only components
    │   ├── polls/                ← Shared poll components
    │   ├── charts/               ← Recharts wrappers
    │   ├── emails/               ← React Email templates
    │   └── shared/               ← Layout, nav, etc.
    ├── db/
    │   ├── index.ts              ← DB client
    │   └── schema.ts             ← Drizzle schema (ALL tables here)
    ├── lib/
    │   ├── auth.ts               ← Better Auth server instance
    │   ├── auth-client.ts        ← Better Auth client instance
    │   ├── resend.ts             ← Resend client
    │   ├── validations.ts        ← Zod schemas
    │   └── utils.ts              ← cn() and shared utilities
    ├── inngest/
    │   ├── client.ts             ← Inngest client
    │   └── functions/
    │       ├── poll-auto-reveal.ts
    │       ├── poll-closing-soon.ts
    │       └── send-results-email.ts
    ├── hooks/
    │   ├── use-poll.ts
    │   ├── use-votes.ts
    │   └── use-admin.ts
    ├── stores/
    │   ├── ui-store.ts           ← Zustand UI state only
    │   └── admin-store.ts        ← Zustand admin UI state
    ├── types/
    │   └── index.ts              ← Shared TypeScript types
    └── styles/
        └── globals.css           ← Tailwind v4 CSS-first config
```

---

## 5. Verified Code Patterns — Copy These Exactly

### 5.1 Database Client (Vercel Postgres / Neon)

```typescript
// src/db/index.ts
import { drizzle } from 'drizzle-orm/vercel-postgres'
import * as schema from './schema'

export const db = drizzle({ schema })
```

### 5.2 drizzle.config.ts

```typescript
// drizzle.config.ts (root)
import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

config({ path: '.env.local' })

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.POSTGRES_URL!,
  },
  strict: true,
  verbose: true,
})
```

### 5.3 Better Auth Server Setup

```typescript
// src/lib/auth.ts
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@/db'
import * as schema from '@/db/schema'
import { resend } from './resend'
import { render } from '@react-email/components'
import { VerificationEmail } from '@/components/emails/verification-email'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const html = await render(VerificationEmail({ name: user.name, verifyUrl: url }))
      void resend.emails.send({
        from: 'Vota <noreply@yourdomain.com>',
        to: user.email,
        subject: 'Verify your Vota account',
        html,
      })
    },
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        defaultValue: 'voter',
        input: false,
      },
    },
  },
})
```

### 5.4 Better Auth Client Setup

```typescript
// src/lib/auth-client.ts
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
})

export const { signIn, signUp, signOut, useSession, getSession } = authClient
```

### 5.5 Better Auth Route Handler

```typescript
// src/app/api/auth/[...all]/route.ts
import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'

export const { GET, POST } = toNextJsHandler(auth)
```

### 5.6 Inngest Client

```typescript
// src/inngest/client.ts
import { Inngest } from 'inngest'

export const inngest = new Inngest({ id: 'vota' })
```

### 5.7 Inngest Route Handler

```typescript
// src/app/api/inngest/route.ts
import { serve } from 'inngest/next'
import { inngest } from '@/inngest/client'
import { pollAutoReveal } from '@/inngest/functions/poll-auto-reveal'
import { pollClosingSoon } from '@/inngest/functions/poll-closing-soon'
import { sendResultsEmail } from '@/inngest/functions/send-results-email'

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [pollAutoReveal, pollClosingSoon, sendResultsEmail],
})
```

### 5.8 Inngest Poll Auto-Reveal Function

```typescript
// src/inngest/functions/poll-auto-reveal.ts
import { inngest } from '../client'
import { db } from '@/db'
import { polls } from '@/db/schema'
import { eq } from 'drizzle-orm'

export const pollAutoReveal = inngest.createFunction(
  { id: 'poll-auto-reveal', name: 'Auto-reveal poll results' },
  { event: 'poll/scheduled.end' },
  async ({ event, step }) => {
    const { pollId } = event.data

    await step.run('reveal-results', async () => {
      await db
        .update(polls)
        .set({ status: 'revealed' })
        .where(eq(polls.id, pollId))
    })

    await step.run('send-results-emails', async () => {
      await inngest.send({
        name: 'poll/results.ready',
        data: { pollId },
      })
    })
  }
)
```

### 5.9 Schedule Inngest Event (when admin creates a poll)

```typescript
// Inside a Server Action — after inserting poll to DB
await inngest.send({
  name: 'poll/scheduled.end',
  data: { pollId: newPoll.id },
  ts: new Date(poll.endAt).getTime(), // fires at exact end time
})
```

### 5.10 Resend Client

```typescript
// src/lib/resend.ts
import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)
```

### 5.11 TanStack Query Provider Setup

```typescript
// src/app/layout.tsx  (or a separate providers.tsx)
'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 min
            retry: 1,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

### 5.12 Zustand Store (v5 syntax — import { create } NOT import create)

```typescript
// src/stores/ui-store.ts
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface UIStore {
  isSidebarOpen: boolean
  activePollId: string | null
  toggleSidebar: () => void
  setActivePoll: (id: string | null) => void
}

export const useUIStore = create<UIStore>()(
  devtools(
    (set) => ({
      isSidebarOpen: true,
      activePollId: null,
      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setActivePoll: (id) => set({ activePollId: id }),
    }),
    { name: 'vota-ui' }
  )
)
```

### 5.13 proxy.ts (Route Protection)

```typescript
// proxy.ts (project root, NOT inside src/)
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  })

  const { pathname } = request.nextUrl

  // Admin routes: require admin role
  if (pathname.startsWith('/admin')) {
    if (!session || session.user.role !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Voter routes: require any authenticated user
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/polls')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    if (!session.user.emailVerified) {
      return NextResponse.redirect(new URL('/verify-email', request.url))
    }
  }
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/polls/:path*'],
}
```

### 5.14 Zod Validation Schemas

```typescript
// src/lib/validations.ts
import { z } from 'zod'

export const POLL_TYPES = ['single', 'multiple', 'ranked', 'yesno', 'rating'] as const

export const createPollSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().max(1000).optional(),
  type: z.enum(POLL_TYPES),
  options: z
    .array(z.string().min(1).max(200))
    .min(2, 'At least 2 options required')
    .max(20, 'Maximum 20 options'),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
}).refine((data) => data.endAt > data.startAt, {
  message: 'End date must be after start date',
  path: ['endAt'],
})

export const castVoteSchema = z.object({
  pollId: z.string().uuid(),
  selections: z.array(
    z.object({
      optionId: z.string().uuid(),
      rank: z.number().optional(),      // for ranked polls
      rating: z.number().min(1).max(5).optional(), // for rating polls
    })
  ).min(1),
})

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
})

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.email(),
  password: z.string().min(8),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})
```

---

## 6. State Management Contract

**What lives in TanStack Query (server state):**
- Poll list (`['polls']`)
- Single poll details (`['poll', id]`)
- Poll results (`['poll-results', id]`)
- Voter list (`['voters']`)
- Turnout analytics (`['analytics', pollId]`)
- Current user session check (use Better Auth's `useSession` instead)

**What lives in Zustand (UI state only):**
- Sidebar open/closed
- Active poll selected in admin list
- Modal open/closed states
- Result chart view mode (bar/pie/donut)
- Admin table filter/sort preferences
- Toast/notification queue

**What lives in component local state (useState):**
- Form input values (use React Hook Form)
- Hover states
- Dropdown open/closed (use Radix primitives)

**Rule: Never fetch data in Zustand. Never store UI state in TanStack Query.**

---

## 7. Server Actions vs Route Handlers — When to Use Each

| Use case | Use |
|---|---|
| Creating a poll | Server Action |
| Casting a vote | Server Action |
| Updating poll status | Server Action |
| Deleting a poll | Server Action |
| Inngest webhook endpoint | Route Handler |
| Better Auth endpoint | Route Handler |
| Export download (PDF/Excel) | Route Handler |

---

## 8. Environment Variables

```bash
# .env.local
# Vercel Postgres (Neon-backed)
POSTGRES_URL=postgres://...
POSTGRES_URL_NON_POOLING=postgres://...   # for migrations only

# Better Auth
BETTER_AUTH_SECRET=<random-64-char-string>
BETTER_AUTH_URL=http://localhost:3000      # change to prod URL in Vercel

# Inngest
INNGEST_EVENT_KEY=<from-inngest-dashboard>
INNGEST_SIGNING_KEY=<from-inngest-dashboard>
INNGEST_DEV=1                             # development only — remove in prod

# Resend
RESEND_API_KEY=re_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 9. Poll Status State Machine

```
DRAFT → ACTIVE → ENDED → REVEALED
         ↑
    (auto at startAt)
              ↑
         (auto at endAt via Inngest)
                      ↑
               (auto by Inngest after endAt)
```

**Status values in DB:** `'draft' | 'active' | 'ended' | 'revealed'`

- `draft`: Admin created but not yet started
- `active`: Voting is open (startAt has passed)
- `ended`: endAt has passed, results hidden
- `revealed`: Inngest job ran, results now public

**Rule: Results MUST be hidden from voters when status is `ended`. Only visible on `revealed`.**

---

## 10. Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Files | kebab-case | `poll-results.tsx` |
| Components | PascalCase | `PollCard` |
| Hooks | camelCase with `use` prefix | `usePollResults` |
| Server Actions | camelCase verbs | `createPoll`, `castVote` |
| DB tables | snake_case | `poll_options` |
| Drizzle schema exports | camelCase | `pollOptions` |
| Zod schemas | camelCase + Schema suffix | `createPollSchema` |
| Zustand stores | camelCase + Store suffix | `useUIStore` |
| TanStack query keys | array strings | `['polls', 'active']` |
| Env vars | SCREAMING_SNAKE_CASE | `RESEND_API_KEY` |
| Route groups | (kebab-case) | `(admin)` |

---

## 11. DO NOT DO List (Anti-Patterns)

```
❌ DO NOT use middleware.ts — use proxy.ts
❌ DO NOT use unstable_cache — use 'use cache' directive
❌ DO NOT access params synchronously — always await them
❌ DO NOT use cookies() synchronously — always await cookies()
❌ DO NOT use Nodemailer — use Resend
❌ DO NOT import create from 'zustand' — import { create } from 'zustand'
❌ DO NOT store server data in Zustand
❌ DO NOT put Inngest functions in /app/api/ routes directly
❌ DO NOT use tailwind.config.js — Tailwind v4 is CSS-first (globals.css only)
❌ DO NOT use class from react-query v4 APIs (isLoading is now isPending)
❌ DO NOT skip Zod validation on Server Actions
❌ DO NOT show poll results when status is not 'revealed'
❌ DO NOT allow a voter to vote twice — always check DB before insert
❌ DO NOT put sensitive data in NEXT_PUBLIC_ env vars
❌ DO NOT use export default in drizzle schema — use named exports
```

---

## 12. Database Migration Commands

```bash
# Generate migration files from schema changes
npm run db:generate   # → npx drizzle-kit generate

# Apply migrations to database
npm run db:migrate    # → npx drizzle-kit migrate

# Quick push (dev only — skips migration files)
npm run db:push       # → npx drizzle-kit push

# Open Drizzle Studio
npm run db:studio     # → npx drizzle-kit studio

# Generate Better Auth schema
npx auth@latest generate
```

**Add to package.json scripts:**
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "email:dev": "email dev --dir src/components/emails"
  }
}
```

---

## 13. Before Starting Any Phase

1. Read the corresponding `phases/phase-XX.md` file completely
2. Read any referenced `features/*.md` files
3. Read any referenced `concerns/*.md` files
4. Check all imports exist before using them
5. Never install a package not listed in Section 2 without explicit instruction
6. After completing a phase, run `npm run build` to confirm zero errors before moving to the next phase

---

## 14. When You Are Unsure

- **Database query?** → Check `src/db/schema.ts` first
- **Auth check?** → Use `auth.api.getSession()` on server, `useSession()` on client
- **Background job?** → Add to `src/inngest/functions/` and register in route handler
- **New email?** → Create template in `src/components/emails/`, call via `resend.emails.send()`
- **Form?** → React Hook Form + Zod always. Never raw state for forms.
- **Color/spacing?** → Read `STYLES.md` first
- **Poll type logic?** → Read `features/voting-engine.md`

---

*Last updated: June 2026 | Stack validated against live npm registry*
