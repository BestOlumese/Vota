# Phase 04 — Admin Poll Creation Engine
## Vota Voting Platform

> **Prerequisite:** Phase 03 complete. Auth works. Admin can log in.
> **References:** `features/poll-management.md`, `concerns/api-error-handling.md`

---

## Objective

Build the complete poll creation system for the admin. Admin can create polls with all 5 types (single, multiple, ranked, yes/no, rating), set dates, add options, and save as draft or publish directly. Includes slug generation for shareable links.

---

## Checklist

- [ ] Poll creation Server Action with full Zod validation
- [ ] Poll creation form with all 5 poll types
- [ ] Dynamic options input (add/remove options)
- [ ] Date picker for start/end dates
- [ ] Slug auto-generated from title
- [ ] Inngest event scheduled on poll creation
- [ ] Poll list page with status badges
- [ ] Poll edit functionality
- [ ] Poll delete (draft only — cannot delete active/revealed)
- [ ] Draft → Active status transition

---

## Step 1 — Poll Server Actions

```typescript
// src/app/(admin)/polls/actions.ts
'use server'

import { db } from '@/db'
import { polls, pollOptions } from '@/db/schema'
import { auth } from '@/lib/auth'
import { inngest } from '@/inngest/client'
import { createPollSchema } from '@/lib/validations'
import { generateSlug } from '@/lib/utils'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export async function createPoll(formData: unknown) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || session.user.role !== 'admin') {
    throw new Error('Unauthorized')
  }

  const parsed = createPollSchema.safeParse(formData)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const { title, description, type, options, startAt, endAt } = parsed.data
  const slug = await generateSlug(title)

  const [newPoll] = await db
    .insert(polls)
    .values({
      title,
      description,
      type,
      status: 'draft',
      slug,
      startAt,
      endAt,
      createdBy: session.user.id,
    })
    .returning()

  // Insert options
  await db.insert(pollOptions).values(
    options.map((text, index) => ({
      pollId: newPoll.id,
      text,
      position: index,
    }))
  )

  // Schedule auto-reveal via Inngest
  await inngest.send({
    name: 'poll/scheduled.end',
    data: { pollId: newPoll.id },
    ts: new Date(endAt).getTime(),
  })

  revalidatePath('/admin/polls')
  redirect(`/admin/polls/${newPoll.id}`)
}

export async function updatePollStatus(pollId: string, status: 'active' | 'draft') {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || session.user.role !== 'admin') throw new Error('Unauthorized')

  await db.update(polls).set({ status }).where(eq(polls.id, pollId))
  revalidatePath('/admin/polls')
  revalidatePath(`/admin/polls/${pollId}`)
}

export async function deletePoll(pollId: string) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || session.user.role !== 'admin') throw new Error('Unauthorized')

  // Only delete drafts
  const [poll] = await db.select().from(polls).where(eq(polls.id, pollId))
  if (!poll) throw new Error('Poll not found')
  if (poll.status !== 'draft') throw new Error('Cannot delete a published poll')

  await db.delete(polls).where(eq(polls.id, pollId))
  revalidatePath('/admin/polls')
  redirect('/admin/polls')
}
```

---

## Step 2 — Slug Generator Utility

```typescript
// Add to src/lib/utils.ts
import { db } from '@/db'
import { polls } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function generateSlug(title: string): Promise<string> {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)

  let slug = base
  let counter = 1

  // Ensure uniqueness
  while (true) {
    const existing = await db
      .select({ id: polls.id })
      .from(polls)
      .where(eq(polls.slug, slug))

    if (existing.length === 0) break
    slug = `${base}-${counter}`
    counter++
  }

  return slug
}
```

---

## Step 3 — Poll Creation Form Component

```tsx
// src/app/(admin)/polls/new/page.tsx
'use client'
import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createPollSchema } from '@/lib/validations'
import { createPoll } from '../actions'
import { Plus, Trash2 } from 'lucide-react'
import type { z } from 'zod'

type CreatePollForm = z.infer<typeof createPollSchema>

const POLL_TYPE_OPTIONS = [
  { value: 'single',   label: 'Single choice',         desc: 'Voters pick exactly one option' },
  { value: 'multiple', label: 'Multiple choice',        desc: 'Voters pick one or more options' },
  { value: 'ranked',   label: 'Ranked choice',          desc: 'Voters rank options by preference' },
  { value: 'yesno',    label: 'Yes / No',               desc: 'Simple binary vote' },
  { value: 'rating',   label: 'Rating (1–5 stars)',     desc: 'Voters rate each option' },
]

export default function NewPollPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<CreatePollForm>({
    resolver: zodResolver(createPollSchema),
    defaultValues: {
      type: 'single',
      options: [{ value: '' }, { value: '' }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'options' as any })
  const pollType = watch('type')
  const showOptions = !['yesno'].includes(pollType)

  const onSubmit = async (data: CreatePollForm) => {
    setIsLoading(true)
    setServerError(null)
    try {
      await createPoll(data)
    } catch (e: any) {
      setServerError(e.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-h2 text-[#0F172A]">Create a new poll</h1>
        <p className="text-small text-[#475569] mt-1">Fill in the details below</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {serverError && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
            <p className="text-small text-[#DC2626]">{serverError}</p>
          </div>
        )}

        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-small font-medium text-[#0F172A]">Poll title *</label>
          <input {...register('title')} className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
          {errors.title && <p className="text-caption text-[#DC2626]">{errors.title.message}</p>}
        </div>

        {/* Poll type */}
        <div className="space-y-1.5">
          <label className="text-small font-medium text-[#0F172A]">Poll type *</label>
          <div className="grid grid-cols-1 gap-2">
            {POLL_TYPE_OPTIONS.map((opt) => (
              <label key={opt.value} className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${pollType === opt.value ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'}`}>
                <input type="radio" value={opt.value} {...register('type')} className="mt-0.5" />
                <div>
                  <p className="text-small font-medium text-[#0F172A]">{opt.label}</p>
                  <p className="text-caption text-[#94A3B8]">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Options (hidden for yesno) */}
        {showOptions && (
          <div className="space-y-2">
            <label className="text-small font-medium text-[#0F172A]">Options *</label>
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-2">
                <input {...register(`options.${index}` as any)} placeholder={`Option ${index + 1}`} className="flex-1 h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
                {fields.length > 2 && (
                  <button type="button" onClick={() => remove(index)} className="h-10 w-10 flex items-center justify-center border border-[#FECACA] rounded-md text-[#DC2626] hover:bg-[#FEF2F2]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {fields.length < 20 && (
              <button type="button" onClick={() => append('')} className="flex items-center gap-1.5 text-small text-[#2563EB] hover:text-[#1D4ED8] font-medium">
                <Plus className="w-4 h-4" />
                Add option
              </button>
            )}
          </div>
        )}

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-small font-medium text-[#0F172A]">Start date *</label>
            <input type="datetime-local" {...register('startAt')} className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
          </div>
          <div className="space-y-1.5">
            <label className="text-small font-medium text-[#0F172A]">End date *</label>
            <input type="datetime-local" {...register('endAt')} className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
          </div>
        </div>

        {/* Submit */}
        <button type="submit" disabled={isLoading} className="w-full h-10 bg-[#2563EB] text-white text-sm font-medium rounded-md hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors">
          {isLoading ? 'Creating poll...' : 'Create Poll'}
        </button>
      </form>
    </div>
  )
}
```

---

## Next Phase

→ Proceed to `phases/phase-05.md` — Voter Dashboard & Poll Browsing
