import { inngest } from '../client'
import { db } from '@/db'
import { polls } from '@/db/schema'
import { eq } from 'drizzle-orm'

export const pollAutoReveal = inngest.createFunction(
  {
    id:       'poll-auto-reveal',
    name:     'Auto-reveal poll results at end time',
    triggers: [{ event: 'poll/scheduled.end' }],
    retries:  3,
  },
  async ({ event, step }) => {
    const { pollId } = event.data as { pollId: string }

    await step.run('flip-to-revealed', async () => {
      const [poll] = await db
        .select({ status: polls.status })
        .from(polls)
        .where(eq(polls.id, pollId))

      if (!poll) throw new Error(`Poll ${pollId} not found`)

      // Only reveal polls that are active or ended — never touch drafts or already-revealed
      if (poll.status === 'active' || poll.status === 'ended') {
        await db
          .update(polls)
          .set({ status: 'revealed' })
          .where(eq(polls.id, pollId))
      }
    })

    // Trigger email delivery — registered in Phase 08
    await step.sendEvent('send-results-emails', {
      name: 'poll/results.ready',
      data: { pollId },
    })

    return { pollId, status: 'revealed' }
  }
)
