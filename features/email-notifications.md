# Feature: Email Notifications

## Three Email Triggers
| Event | When | Inngest Event |
|---|---|---|
| Poll opened | Admin publishes | `poll/opened` |
| Closing soon | 24h before endAt | `poll/closing.warning` |
| Results live | Auto-reveal fires | `poll/results.ready` |

## Templates (src/components/emails/)
- `verification-email.tsx` — Phase 03
- `poll-opened-email.tsx` — Phase 08
- `poll-closing-soon-email.tsx` — Phase 08
- `poll-results-email.tsx` — Phase 08

## Resend Config
```typescript
// Always from this address:
from: 'Vota <noreply@votaapp.com>'
// Dev testing: to: 'delivered@resend.dev'
```

## Rules
1. Never `await` email sends — use `void`
2. Always send from Inngest functions, not Server Actions
3. Batch: max 10 emails per Inngest step
4. Never include other voters' data in emails
5. Preview: `npm run email:dev`
