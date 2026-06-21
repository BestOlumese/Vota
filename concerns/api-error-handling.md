# Concern: API Error Handling Standards
## Vota Voting Platform

---

## Server Action Error Pattern

```typescript
// Every Server Action returns one of these shapes:
type ActionResult<T> =
  | { data: T; error: null }
  | { data: null; error: Record<string, string[]> }

// Usage:
export async function createPoll(input: unknown) {
  const parsed = createPollSchema.safeParse(input)
  if (!parsed.success) {
    return { data: null, error: parsed.error.flatten().fieldErrors }
  }
  try {
    const result = await db.insert(polls).values(parsed.data).returning()
    return { data: result[0], error: null }
  } catch (err) {
    console.error('createPoll failed:', err)
    return { data: null, error: { _root: ['Failed to create poll. Please try again.'] } }
  }
}
```

---

## Route Handler Error Pattern

```typescript
// Always return consistent JSON error shapes
export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const data = await db.select().from(polls)
    return Response.json({ data })
  } catch (err) {
    console.error('GET /api/polls failed:', err)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

---

## HTTP Status Codes to Use

| Situation | Status |
|---|---|
| Not authenticated | 401 |
| Authenticated but wrong role | 403 |
| Resource not found | 404 |
| Validation failed | 422 |
| Internal server error | 500 |
| Success with data | 200 |
| Success, no content | 204 |

---

## Never Do These

```typescript
// ❌ WRONG — exposes internal error details to client
return Response.json({ error: err.message }, { status: 500 })

// ✅ CORRECT — generic message to client, full error logged server-side
console.error('Error details:', err)
return Response.json({ error: 'Something went wrong' }, { status: 500 })
```

---

## Error Display in Forms

```tsx
// Always display server errors above the submit button
{serverError && (
  <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
    <p className="text-small text-[#DC2626]">{serverError}</p>
  </div>
)}
```
