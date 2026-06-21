import { inngest } from '../client'

export const pollClosingSoon = inngest.createFunction(
  {
    id:       'poll-closing-soon',
    name:     'Send 24-hour closing warning',
    triggers: [{ event: 'poll/closing.soon' }],
  },
  async ({ event, step }) => {
    const { pollId, endAt } = event.data as { pollId: string; endAt: string }

    const warningTime = new Date(new Date(endAt).getTime() - 24 * 60 * 60 * 1000)

    if (warningTime > new Date()) {
      await step.sleepUntil('wait-for-warning-time', warningTime)
    }

    // Trigger closing-warning emails — registered in Phase 08
    await step.sendEvent('notify-voters', {
      name: 'poll/closing.warning',
      data: { pollId },
    })

    return { pollId, sentAt: new Date().toISOString() }
  }
)
