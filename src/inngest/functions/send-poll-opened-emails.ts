import { inngest } from '../client'
import { db } from '@/db'
import { user } from '@/db/schema'
import { and, eq } from 'drizzle-orm'
import { mailer } from '@/lib/mailer'
import { render } from '@react-email/components'
import { PollOpenedEmail } from '@/components/emails/poll-opened-email'

export const sendPollOpenedEmails = inngest.createFunction(
  {
    id:          'send-poll-opened-emails',
    name:        'Notify voters when a poll opens',
    triggers:    [{ event: 'poll/opened' }],
    concurrency: { limit: 1 },
  },
  async ({ event, step }) => {
    const { pollTitle, pollUrl, endAt } = event.data as {
      pollId:    string
      pollTitle: string
      pollUrl:   string
      endAt:     string
    }

    const voters = await step.run('get-verified-voters', () =>
      db
        .select({ id: user.id, name: user.name, email: user.email })
        .from(user)
        .where(and(eq(user.role, 'voter'), eq(user.emailVerified, true)))
    )

    // Send in batches of 10
    for (let i = 0; i < voters.length; i += 10) {
      const batch = voters.slice(i, i + 10)
      await step.run(`send-batch-${i}`, async () => {
        for (const voter of batch) {
          const html = await render(
            PollOpenedEmail({ voterName: voter.name, pollTitle, pollUrl, endAt })
          )
          await mailer.sendMail({
            from:    process.env.SMTP_FROM ?? `Vota <${process.env.SMTP_USER}>`,
            to:      voter.email,
            subject: `New poll open: ${pollTitle}`,
            html,
          })
        }
      })
    }

    return { sent: voters.length }
  }
)
