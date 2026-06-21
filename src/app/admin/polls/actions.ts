'use server'

import { db } from '@/db'
import { polls, pollOptions } from '@/db/schema'
import { auth } from '@/lib/auth'
import { createPollSchema, updatePollSchema } from '@/lib/validations'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

type ActionResult<T = null> =
  | { data: T; error: null }
  | { data: null; error: Record<string, string[]> }

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || session.user.role !== 'admin') return null
  return session
}

async function generateSlug(title: string): Promise<string> {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)

  let slug = base
  let counter = 1

  for (;;) {
    const existing = await db
      .select({ id: polls.id })
      .from(polls)
      .where(eq(polls.slug, slug))

    if (existing.length === 0) break
    slug = `${base}-${counter++}`
  }

  return slug
}

// ── Create ──────────────────────────────────────────────────────────────────

export async function createPoll(
  formData: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  if (!session) return { data: null, error: { _root: ['Unauthorized'] } }

  const parsed = createPollSchema.safeParse(formData)
  if (!parsed.success) {
    return { data: null, error: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const { title, description, type, options, startAt, endAt } = parsed.data

  try {
    const slug = await generateSlug(title)

    const [newPoll] = await db
      .insert(polls)
      .values({ title, description, type, status: 'draft', slug, startAt, endAt, createdBy: session.user.id })
      .returning()

    const finalOptions = type === 'yesno' ? ['Yes', 'No'] : (options ?? [])
    if (finalOptions.length > 0) {
      await db.insert(pollOptions).values(
        finalOptions.map((text, index) => ({ pollId: newPoll.id, text, position: index }))
      )
    }

    // Schedule Inngest events — non-blocking, swallow if not configured in dev
    try {
      const { inngest } = await import('@/inngest/client')
      await inngest.send([
        {
          name: 'poll/scheduled.end',
          data: { pollId: newPoll.id },
          ts:   new Date(endAt).getTime(),
        },
        {
          name: 'poll/closing.soon',
          data: { pollId: newPoll.id, endAt: endAt.toISOString() },
        },
      ])
    } catch {
      // swallow — poll creation still succeeds without Inngest
    }

    revalidatePath('/admin/polls')
    return { data: { id: newPoll.id }, error: null }
  } catch (err) {
    console.error('createPoll failed:', err)
    return { data: null, error: { _root: ['Failed to create poll. Please try again.'] } }
  }
}

// ── Update ──────────────────────────────────────────────────────────────────

export async function updatePoll(
  pollId: string,
  formData: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  if (!session) return { data: null, error: { _root: ['Unauthorized'] } }

  const parsed = updatePollSchema.safeParse(formData)
  if (!parsed.success) {
    return { data: null, error: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const { title, description, options, startAt, endAt } = parsed.data

  try {
    const [existing] = await db
      .select({ status: polls.status, type: polls.type })
      .from(polls)
      .where(eq(polls.id, pollId))

    if (!existing) return { data: null, error: { _root: ['Poll not found'] } }
    if (existing.status !== 'draft') {
      return { data: null, error: { _root: ['Only draft polls can be edited'] } }
    }

    await db.update(polls).set({ title, description, startAt, endAt }).where(eq(polls.id, pollId))

    if (existing.type !== 'yesno' && options && options.length >= 2) {
      await db.delete(pollOptions).where(eq(pollOptions.pollId, pollId))
      await db.insert(pollOptions).values(
        options.map((text, index) => ({ pollId, text, position: index }))
      )
    }

    revalidatePath('/admin/polls')
    revalidatePath(`/admin/polls/${pollId}`)
    return { data: { id: pollId }, error: null }
  } catch (err) {
    console.error('updatePoll failed:', err)
    return { data: null, error: { _root: ['Failed to update poll'] } }
  }
}

// ── Status toggle ────────────────────────────────────────────────────────────

export async function updatePollStatus(
  pollId: string,
  status: 'active' | 'draft'
): Promise<ActionResult> {
  const session = await requireAdmin()
  if (!session) return { data: null, error: { _root: ['Unauthorized'] } }

  try {
    const [poll] = await db
      .select({ title: polls.title, endAt: polls.endAt })
      .from(polls)
      .where(eq(polls.id, pollId))

    if (!poll) return { data: null, error: { _root: ['Poll not found'] } }

    await db.update(polls).set({ status }).where(eq(polls.id, pollId))

    // When publishing (draft → active), fire all Inngest events
    if (status === 'active') {
      try {
        const { inngest } = await import('@/inngest/client')
        const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
        await inngest.send([
          {
            name: 'poll/scheduled.end',
            data: { pollId },
            ts:   poll.endAt.getTime(),
          },
          {
            name: 'poll/closing.soon',
            data: { pollId, endAt: poll.endAt.toISOString() },
          },
          {
            name: 'poll/opened',
            data: {
              pollId,
              pollTitle: poll.title,
              pollUrl:   `${appUrl}/polls/${pollId}`,
              endAt:     poll.endAt.toLocaleString('en-GB', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              }),
            },
          },
        ])
      } catch {
        // swallow — status update still succeeds without Inngest
      }
    }

    revalidatePath('/admin/polls')
    revalidatePath(`/admin/polls/${pollId}`)
    return { data: null, error: null }
  } catch (err) {
    console.error('updatePollStatus failed:', err)
    return { data: null, error: { _root: ['Failed to update status'] } }
  }
}

// ── Delete ──────────────────────────────────────────────────────────────────

export async function deletePoll(pollId: string): Promise<ActionResult> {
  const session = await requireAdmin()
  if (!session) return { data: null, error: { _root: ['Unauthorized'] } }

  try {
    const [poll] = await db
      .select({ status: polls.status })
      .from(polls)
      .where(eq(polls.id, pollId))

    if (!poll) return { data: null, error: { _root: ['Poll not found'] } }
    if (poll.status !== 'draft') {
      return { data: null, error: { _root: ['Only draft polls can be deleted'] } }
    }

    await db.delete(polls).where(eq(polls.id, pollId))
    revalidatePath('/admin/polls')
    return { data: null, error: null }
  } catch (err) {
    console.error('deletePoll failed:', err)
    return { data: null, error: { _root: ['Failed to delete poll'] } }
  }
}
