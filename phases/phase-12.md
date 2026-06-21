# Phase 012 — Shareable Result Links & Public Pages
## Vota Voting Platform

> **Prerequisite:** Phase 11 complete. `npm run build` passes with zero errors.
> **References:** `features/shareable-links.md`, `concerns/security-auth.md`

---

## Objective

Create public shareable result pages accessible without login. Each revealed poll has a unique slug-based URL (e.g. /results/board-election-2026). Social share metadata included.

---

## Checklist

- [ ] Public results page at `/results/[slug]`
- [ ] No login required for public results
- [ ] Returns 404 if poll not found or not revealed
- [ ] Shows charts + vote counts
- [ ] Open Graph meta tags for social sharing
- [ ] Copy link button
- [ ] Timestamp of when results were revealed

---

## Step 1 — Public Results Page

```tsx
// src/app/results/[slug]/page.tsx
import { db } from '@/db'
import { polls, pollOptions, votes, voteItems } from '@/db/schema'
import { eq, count } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ResultsCharts } from '@/components/charts/results-charts'
import { ShareButton } from '@/components/shared/share-button'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const [poll] = await db.select().from(polls).where(eq(polls.slug, slug))
  if (!poll) return { title: 'Results Not Found' }
  return {
    title: \`\${poll.title} — Vota Results\`,
    description: \`View the results of: \${poll.title}\`,
    openGraph: {
      title: \`\${poll.title} — Vota Poll Results\`,
      description: 'View the official poll results',
      type: 'website',
    },
  }
}

export default async function PublicResultsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  const [poll] = await db.select().from(polls).where(eq(polls.slug, slug))
  if (!poll) notFound()
  if (poll.status !== 'revealed') notFound()

  const options = await db.select().from(pollOptions).where(eq(pollOptions.pollId, poll.id)).orderBy(pollOptions.position)
  const [{ count: totalCount }] = await db.select({ count: count() }).from(votes).where(eq(votes.pollId, poll.id))

  const optionCounts = await db
    .select({ optionId: voteItems.optionId, count: count() })
    .from(voteItems)
    .innerJoin(votes, eq(voteItems.voteId, votes.id))
    .where(eq(votes.pollId, poll.id))
    .groupBy(voteItems.optionId)

  const countMap = new Map(optionCounts.map((r) => [r.optionId, r.count]))

  const results = options.map((opt) => ({
    id: opt.id,
    text: opt.text,
    count: countMap.get(opt.id) ?? 0,
    percentage: totalCount > 0 ? Math.round(((countMap.get(opt.id) ?? 0) / totalCount) * 100) : 0,
  }))

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Public nav */}
      <header className="bg-white border-b border-[#E2E8F0] px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <h1 className="text-h3 text-[#0F2B5B]">Vota</h1>
          <ShareButton />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD] rounded-full text-label px-3 py-1 mb-3">
            Results Live
          </div>
          <h1 className="text-h1 text-[#0F172A]">{poll.title}</h1>
          <p className="text-small text-[#475569] mt-2">{totalCount} votes cast</p>
        </div>
        <ResultsCharts results={results} pollType={poll.type} />
      </main>
    </div>
  )
}
```

---

## Step 2 — Share Button Component

```tsx
// src/components/shared/share-button.tsx
'use client'
import { useState } from 'react'
import { Link2, Check } from 'lucide-react'

export function ShareButton() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button onClick={handleCopy} className="flex items-center gap-2 h-9 px-4 border border-[#E2E8F0] rounded-md text-small text-[#475569] hover:bg-[#F8FAFC] transition-colors">
      {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Link2 className="w-4 h-4" />}
      {copied ? 'Copied!' : 'Copy link'}
    </button>
  )
}
```

---

## 🎉 Phase 12 Complete — Vota is Feature Complete!

Run final checks:
\`\`\`bash
npm run build
npm run lint
\`\`\`

Then deploy to Vercel:
\`\`\`bash
vercel --prod
\`\`\`

Don't forget to:
1. Add all environment variables to Vercel dashboard
2. Register your Inngest production URL in Inngest dashboard
3. Verify your sending domain in Resend dashboard
4. Run \`npm run db:migrate\` against production DB

---

## Next Phase

→ **Vota is complete.** Deploy to Vercel and configure production environment variables.
