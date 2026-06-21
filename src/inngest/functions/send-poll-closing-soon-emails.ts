import { inngest } from '../client'
import { db } from '@/db'
import { user, polls, votes } from '@/db/schema'
import { and, eq } from 'drizzle-orm'
import { mailer } from '@/lib/mailer'
import { render } from '@react-email/components'
import { PollClosingSoonEmail } from '@/components/emails/poll-closing-soon-email'

export const sendPollClosingSoonEmails = inngest.createFunction(
  {
    id:       'send-poll-closing-soon-emails',
    name:     'Notify voters 24h before a poll closes',
    triggers: [{ event: 'poll/closing.warning' }],
  },
  async ({ event, step }) => {
    const { pollId } = event.data as { pollId: string }

    const pollData = await step.run('get-poll', async () => {
      const [poll] = await db
        .select({ title: polls.title, endAt: polls.endAt })
        .from(polls)
        .where(eq(polls.id, pollId))
      return poll ?? null
    })

    if (!pollData) return { error: 'Poll not found', sent: 0 }

    // Only notify voters who haven't voted yet
    const voters = await step.run('get-non-voters', async () => {
      const allVerified = await db
        .select({ id: user.id, name: user.name, email: user.email })
        .from(user)
        .where(and(eq(user.role, 'voter'), eq(user.emailVerified, true)))

      const alreadyVoted = await db
        .select({ userId: votes.userId })
        .from(votes)
        .where(eq(votes.pollId, pollId))

      const votedSet = new Set(alreadyVoted.map((v) => v.userId))
      return allVerified.filter((v) => !votedSet.has(v.id))
    })

    const pollUrl = `${process.env.NEXT_PUBLIC_APP_URL}/polls/${pollId}`
    const endAt   = new Date(pollData.endAt).toLocaleString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })

    for (let i = 0; i < voters.length; i += 10) {
      const batch = voters.slice(i, i + 10)
      await step.run(`send-batch-${i}`, async () => {
        for (const voter of batch) {
          const html = await render(
            PollClosingSoonEmail({
              voterName: voter.name,
              pollTitle: pollData.title,
              pollUrl,
              endAt,
            })
          )
          await mailer.sendMail({
            from:    process.env.SMTP_FROM ?? `Vota <${process.env.SMTP_USER}>`,
            to:      voter.email,
            subject: `Last chance to vote: ${pollData.title}`,
            html,
          })
        }
      })
    }

    return { sent: voters.length }
  }
)
