# Feature: Voting Engine
## Vota Voting Platform

---

## Overview

The voting engine handles all 5 poll types. Integrity is enforced at three layers: `proxy.ts` (auth), Server Action (business logic), and the database unique constraint.

---

## Poll Type Behavior Matrix

| Type | Selection | UI | DB Storage |
|---|---|---|---|
| `single` | Exactly 1 option | Radio buttons | 1 voteItem, no rank/rating |
| `multiple` | 1 or more options | Checkboxes | N voteItems |
| `ranked` | All options ordered | Drag-to-rank | N voteItems with `rank` field |
| `yesno` | Yes or No | Two large buttons | 1 voteItem (yes/no option) |
| `rating` | 1–5 stars per option | Star selector per row | N voteItems with `rating` field |

---

## Double-Vote Prevention (Three Layers)

**Layer 1: proxy.ts** — checks session before access to `/polls/[id]/vote`

**Layer 2: Server Action check**
```typescript
const existingVote = await db
  .select({ id: votes.id })
  .from(votes)
  .where(and(eq(votes.pollId, pollId), eq(votes.userId, session.user.id)))

if (existingVote.length > 0) {
  return { error: { _root: ['You have already voted in this poll'] } }
}
```

**Layer 3: Database unique constraint**
```sql
UNIQUE (user_id, poll_id)  -- in votes table — final safety net
```

---

## Validation Rules per Type

```typescript
// In castVoteSchema (src/lib/validations.ts):

// single: exactly 1 selection
selections: z.array(...).length(1, 'Select exactly one option')

// multiple: 1 or more
selections: z.array(...).min(1, 'Select at least one option').max(20)

// ranked: all options, each with a unique rank
selections: z.array(z.object({ optionId: z.string().uuid(), rank: z.number().min(1) }))

// yesno: exactly 1 (yes or no option ID)
selections: z.array(...).length(1)

// rating: one rating per option, 1–5
selections: z.array(z.object({ optionId: z.string().uuid(), rating: z.number().min(1).max(5) }))
```

---

## Results Calculation per Type

### Single / Multiple / Yes-No
Count `voteItems` grouped by `optionId`, sorted descending.

### Ranked Choice (Borda Count)
```typescript
// If N options, rank 1 = N-1 points, rank 2 = N-2 points, etc.
const score = (rank: number, totalOptions: number) => totalOptions - rank
```

### Rating (Average)
```sql
SELECT option_id, AVG(rating) as avg_rating, COUNT(*) as count
FROM vote_items
WHERE vote_id IN (SELECT id FROM votes WHERE poll_id = $pollId)
GROUP BY option_id
ORDER BY avg_rating DESC
```

---

## Rules AI Must Never Break

1. Never show results when `poll.status !== 'revealed'` — not even to the admin in voter-facing views
2. Always check `poll.status === 'active'` before accepting a vote
3. Always wrap vote + voteItems insert in a transaction
4. Votes are permanent — no update or delete of vote records
