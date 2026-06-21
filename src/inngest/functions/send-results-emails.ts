import { inngest } from '../client'
import { db } from '@/db'
import { user, polls, votes } from '@/db/schema'
import { count, eq } from 'drizzle-orm'
import { mailer } from '@/lib/mailer'
import { render } from '@react-email/components'
import { PollResultsEmail } from '@/components/emails/poll-results-email'

export const sendResultsEmails = inngest.createFunction(
  {
    id:       'send-results-emails',
    name:     'Notify participants when poll results go live',
    triggers: [{ event: 'poll/results.ready' }],
  },
  async ({ event, step }) => {
    const { pollId } = event.data as { pollId: string }

    const pollData = await step.run('get-poll', async () => {
      const [poll] = await db
        .select({ title: polls.title })
        .from(polls)
        .where(eq(polls.id, pollId))
      return poll ?? null
    })

    if (!pollData) return { error: 'Poll not found', sent: 0 }

    const { participants, totalVotes } = await step.run('get-participants', async () => {
      const rows = await db
        .select({ name: user.name, email: user.email })
        .from(votes)
        .innerJoin(user, eq(votes.userId, user.id))
        .where(eq(votes.pollId, pollId))

      const [{ n }] = await db
        .select({ n: count() })
        .from(votes)
        .where(eq(votes.pollId, pollId))

      return { participants: rows, totalVotes: Number(n) }
    })

    const resultsUrl = `${process.env.NEXT_PUBLIC_APP_URL}/polls/${pollId}`

    for (let i = 0; i < participants.length; i += 10) {
      const batch = participants.slice(i, i + 10)
      await step.run(`send-batch-${i}`, async () => {
        for (const p of batch) {
          const html = await render(
            PollResultsEmail({
              voterName:  p.name,
              pollTitle:  pollData.title,
              resultsUrl,
              totalVotes,
            })
          )
          await mailer.sendMail({
            from:    process.env.SMTP_FROM ?? `Vota <${process.env.SMTP_USER}>`,
            to:      p.email,
            subject: `Results are live: ${pollData.title}`,
            html,
          })
        }
      })
    }

    return { sent: participants.length }
  }
)
