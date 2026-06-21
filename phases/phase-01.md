# Phase 01 — Project Setup & Foundation
## Vota Voting Platform

> **Prerequisite:** Read `AGENTS.md` and `STYLES.md` completely before starting this phase.

---

## Objective

Bootstrap a clean, properly configured Next.js 16 project with Tailwind v4, shadcn/ui, TypeScript, and all base dependencies installed. At the end of this phase you will have a running dev server with no errors and a working folder structure.

---

## Checklist

- [ ] Next.js 16 project created with correct flags
- [ ] Tailwind v4 configured (CSS-first, no tailwind.config.js)
- [ ] shadcn/ui initialized
- [ ] Inter font configured
- [ ] All dependencies installed
- [ ] Folder structure created
- [ ] Environment variables file created
- [ ] Drizzle config created
- [ ] `npm run dev` works with zero errors
- [ ] `npm run build` works with zero errors

---

## Step 1 — Create the Next.js App

```bash
npx create-next-app@latest vota \
  --typescript \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-tailwind \
  --eslint
```

> Choose `No` for Tailwind during setup — we install v4 manually.

```bash
cd vota
```

---

## Step 2 — Install Tailwind v4

```bash
npm install tailwindcss @tailwindcss/postcss postcss
```

Create `postcss.config.mjs`:
```js
// postcss.config.mjs
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

> **Important:** There is no `tailwind.config.js` in Tailwind v4. All config is in `globals.css` using `@theme`.

---

## Step 3 — Initialize shadcn/ui

```bash
npx shadcn@latest init
```

When prompted:
- Style: **Default**
- Base color: **Slate** (we will override colors in globals.css)
- CSS variables: **Yes**

This creates `components.json` and updates `globals.css`.

---

## Step 4 — Install All Project Dependencies

```bash
# Auth
npm install better-auth

# Database
npm install drizzle-orm @vercel/postgres
npm install -D drizzle-kit

# Background jobs
npm install inngest

# Email
npm install resend react-email @react-email/components

# State
npm install @tanstack/react-query @tanstack/react-query-devtools zustand

# Forms & validation
npm install react-hook-form @hookform/resolvers zod

# Charts
npm install recharts

# Export
npm install jspdf jspdf-autotable xlsx

# Utilities
npm install date-fns clsx tailwind-merge lucide-react
```

---

## Step 5 — Replace globals.css with Vota Design System

Completely replace `src/styles/globals.css` (or wherever shadcn put it) with the content from `STYLES.md` Section 2.1. Include all `@theme` variables and `@layer components` classes.

```css
/* src/styles/globals.css */
@import "tailwindcss";
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

@theme {
  --color-primary:          #0F2B5B;
  --color-primary-hover:    #1A3B7A;
  --color-primary-active:   #0A1E40;
  --color-primary-fg:       #FFFFFF;
  --color-accent:           #2563EB;
  --color-accent-hover:     #1D4ED8;
  --color-accent-light:     #EFF6FF;
  --color-bg:               #FFFFFF;
  --color-surface:          #F8FAFC;
  --color-surface-raised:   #F1F5F9;
  --color-border:           #E2E8F0;
  --color-border-strong:    #CBD5E1;
  --color-text:             #0F172A;
  --color-text-secondary:   #475569;
  --color-text-muted:       #94A3B8;
  --color-success:          #16A34A;
  --color-success-bg:       #F0FDF4;
  --color-error:            #DC2626;
  --color-error-bg:         #FEF2F2;
  --color-warning:          #D97706;
  --color-warning-bg:       #FFFBEB;
  --color-info:             #0284C7;
  --color-info-bg:          #F0F9FF;
  --font-sans:              'Inter', system-ui, sans-serif;
  --radius-sm:              4px;
  --radius-md:              8px;
  --radius-lg:              12px;
}

@layer base {
  * { box-sizing: border-box; }
  body {
    font-family: var(--font-sans);
    color: #0F172A;
    background: #FFFFFF;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}

@layer components {
  .text-h1      { font-size: 30px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.25; }
  .text-h2      { font-size: 24px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; }
  .text-h3      { font-size: 20px; font-weight: 500; line-height: 1.4; }
  .text-body    { font-size: 15px; font-weight: 400; line-height: 1.6; }
  .text-small   { font-size: 13px; font-weight: 400; line-height: 1.5; }
  .text-label   { font-size: 12px; font-weight: 500; letter-spacing: 0.03em; text-transform: uppercase; }
  .text-caption { font-size: 11px; font-weight: 400; }
}
```

---

## Step 6 — Configure Inter Font (Next.js Font Optimization)

```typescript
// src/app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../styles/globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Vota — Digital Voting Platform',
  description: 'Clean, secure digital voting for every occasion',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[#F8FAFC] min-h-screen">
        {children}
      </body>
    </html>
  )
}
```

---

## Step 7 — Create Full Folder Structure

Run this to create all needed directories:

```bash
mkdir -p src/app/{api/{auth/\[...all\],inngest},\(auth\)/{login,register,verify-email},\(admin\)/{dashboard,polls/{new,\[id\]/{edit,results}},voters},\(voter\)/{polls/\[id\]/vote,my-votes},results/\[slug\]}
mkdir -p src/{components/{ui,admin,voter,polls,charts,emails,shared},db,lib,inngest/functions,hooks,stores,types,styles}
```

---

## Step 8 — Create Environment Variables

```bash
# .env.local
POSTGRES_URL=
POSTGRES_URL_NON_POOLING=

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
INNGEST_DEV=1

RESEND_API_KEY=

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Leave values blank for now. Fill them in Phase 2 (Postgres) and Phase 3 (Auth).

---

## Step 9 — Create drizzle.config.ts

```typescript
// drizzle.config.ts (project root)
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

---

## Step 10 — Create utils.ts

```typescript
// src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

## Step 11 — Create Base Types

```typescript
// src/types/index.ts
export type PollType = 'single' | 'multiple' | 'ranked' | 'yesno' | 'rating'
export type PollStatus = 'draft' | 'active' | 'ended' | 'revealed'
export type UserRole = 'admin' | 'voter'

export interface Poll {
  id: string
  title: string
  description: string | null
  type: PollType
  status: PollStatus
  startAt: Date
  endAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface PollOption {
  id: string
  pollId: string
  text: string
  position: number
}

export interface VoteResult {
  optionId: string
  optionText: string
  count: number
  percentage: number
}
```

---

## Step 12 — Update package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "email:dev": "email dev --dir src/components/emails"
  }
}
```

---

## Step 13 — Create a Placeholder Home Page

```tsx
// src/app/page.tsx
export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-h1 text-[#0F2B5B]">Vota</h1>
        <p className="text-body text-[#475569] mt-2">Setup complete. Move to Phase 02.</p>
      </div>
    </main>
  )
}
```

---

## Step 14 — Verify Setup

```bash
npm run dev
```

- Open http://localhost:3000 — should show "Vota" in deep navy on a light gray page
- No TypeScript errors in terminal
- No console errors in browser

```bash
npm run build
```

- Build must complete with **zero errors** before proceeding to Phase 02

---

## Common Errors in Phase 01

| Error | Fix |
|---|---|
| `Cannot find module 'tailwindcss'` | Run `npm install tailwindcss @tailwindcss/postcss` |
| `@import "tailwindcss"` error | Ensure `@tailwindcss/postcss` is in postcss.config.mjs |
| `Module not found: @/` | Check `tsconfig.json` has `"@/*": ["./src/*"]` in paths |
| shadcn components not styled | Check globals.css is imported in layout.tsx |
| Inter font 404 | Use `next/font/google` not a CDN `<link>` tag |

---

## Next Phase

→ Proceed to `phases/phase-02.md` — Database Schema & Drizzle Setup
