# Phase 08 — Email Notification System (Resend)
## Vota Voting Platform

> **Prerequisite:** Phase 7 complete. `npm run build` passes with zero errors.
> **References:** `features/email-notifications.md`, `concerns/security-auth.md`

---

## Objective

Build all three Resend + React Email notification flows: (1) Poll opened — sent to all registered voters when admin publishes a poll, (2) Closing soon — sent 24 hours before poll ends, (3) Results live — sent when Inngest auto-reveals.

---

## Checklist

- [ ] `poll-opened-email.tsx` React Email template
- [ ] `poll-closing-soon-email.tsx` React Email template
- [ ] `poll-results-email.tsx` React Email template
- [ ] `sendPollOpenedEmails` Inngest function
- [ ] `sendPollClosingSoonEmails` Inngest function (triggered by pollClosingSoon)
- [ ] `sendResultsEmails` Inngest function (triggered by pollAutoReveal)
- [ ] All emails preview correctly via `npm run email:dev`
- [ ] Test email delivery to `delivered@resend.dev` in dev

---

## Step 1 — Poll Opened Email Template

```tsx
// src/components/emails/poll-opened-email.tsx
import { Html, Head, Preview, Body, Container, Section, Heading, Text, Button } from '@react-email/components'
import * as React from 'react'

interface Props { voterName: string; pollTitle: string; pollUrl: string; endAt: string }

export function PollOpenedEmail({ voterName, pollTitle, pollUrl, endAt }: Props) {
  return (
    <Html><Head />
      <Preview>New poll open: {pollTitle}</Preview>
      <Body style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
        <Container style={{ maxWidth: '480px', margin: '40px auto', padding: '0 20px' }}>
          <Section style={{ backgroundColor: '#0F2B5B', borderRadius: '12px 12px 0 0', padding: '24px', textAlign: 'center' }}>
            <Heading style={{ color: '#fff', fontSize: '24px', margin: 0 }}>Vota</Heading>
          </Section>
          <Section style={{ backgroundColor: '#fff', borderRadius: '0 0 12px 12px', padding: '32px', border: '1px solid #E2E8F0', borderTop: 'none' }}>
            <Heading style={{ fontSize: '20px', color: '#0F172A', fontWeight: 600 }}>A new poll is open</Heading>
            <Text style={{ color: '#475569', fontSize: '15px', lineHeight: '1.6' }}>
              Hi {voterName}, you are invited to vote in: <strong>{pollTitle}</strong>
            </Text>
            <Text style={{ color: '#475569', fontSize: '13px' }}>Voting closes: {endAt}</Text>
            <Button href={pollUrl} style={{ backgroundColor: '#2563EB', color: '#fff', padding: '12px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, textDecoration: 'none', display: 'inline-block', marginTop: '8px' }}>
              Cast Your Vote
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
```

---

## Step 2 — Send Emails Inngest Function

```typescript
// src/inngest/functions/send-poll-opened-emails.ts
import { inngest } from '../client'
import { db } from '@/db'
import { user } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { resend } from '@/lib/resend'
import { render } from '@react-email/components'
import { PollOpenedEmail } from '@/components/emails/poll-opened-email'

export const sendPollOpenedEmails = inngest.createFunction(
  { id: 'send-poll-opened-emails', concurrency: { limit: 5 } },
  { event: 'poll/opened' },
  async ({ event, step }) => {
    const { pollId, pollTitle, pollUrl, endAt } = event.data

    // Get all verified voters
    const voters = await step.run('get-voters', () =>
      db.select({ id: user.id, name: user.name, email: user.email })
        .from(user)
        .where(eq(user.role, 'voter'))
        .where(eq(user.emailVerified, true))
    )

    // Send in batches of 10
    for (let i = 0; i < voters.length; i += 10) {
      const batch = voters.slice(i, i + 10)
      await step.run(`send-batch-${i}`, async () => {
        for (const voter of batch) {
          const html = await render(PollOpenedEmail({ voterName: voter.name, pollTitle, pollUrl, endAt }))
          void resend.emails.send({
            from: 'Vota <noreply@votaapp.com>',
            to: voter.email,
            subject: `New poll: ${pollTitle}`,
            html,
          })
        }
      })
    }
  }
)
```

---

## Step 3 — Preview Emails in Development

```bash
npm run email:dev
```

Open http://localhost:3000 to preview all email templates with realistic data.

---

## Step 4 — Trigger Events

When admin publishes a poll (status → active):
```typescript
await inngest.send({
  name: 'poll/opened',
  data: { pollId, pollTitle: poll.title, pollUrl: `${APP_URL}/polls/${pollId}`, endAt: poll.endAt.toLocaleString() },
})
```

---

## Next Phase

→ Proceed to `phases/phase-09.md`
