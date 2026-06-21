import { serve } from 'inngest/next'
import { inngest } from '@/inngest/client'
import { pollAutoReveal } from '@/inngest/functions/poll-auto-reveal'
import { pollClosingSoon } from '@/inngest/functions/poll-closing-soon'
import { sendPollOpenedEmails } from '@/inngest/functions/send-poll-opened-emails'
import { sendPollClosingSoonEmails } from '@/inngest/functions/send-poll-closing-soon-emails'
import { sendResultsEmails } from '@/inngest/functions/send-results-emails'

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    pollAutoReveal,
    pollClosingSoon,
    sendPollOpenedEmails,
    sendPollClosingSoonEmails,
    sendResultsEmails,
  ],
})
