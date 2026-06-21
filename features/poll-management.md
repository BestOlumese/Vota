# Feature: Poll Management

## Poll Lifecycle
```
DRAFT → ACTIVE → ENDED → REVEALED
```
| Status | Admin | Voter |
|---|---|---|
| draft | Edit, publish, delete | Nothing |
| active | View stats only | Vote once |
| ended | Nothing | "Results coming soon" |
| revealed | Download exports | View results |

## Validation Rules
- Title: required, 3–200 chars
- Type: one of 5 types
- Options: min 2, max 20 (not required for yesno)
- Start date: must be valid datetime
- End date: must be after start date
- Min poll duration: 1 hour

## Deletion Rules
- Draft: deletable
- Active/Ended/Revealed: NOT deletable — show error message

## Slug Generation
Auto-generated from title. Never editable. Always unique.
```typescript
const slug = await generateSlug(title) // from lib/utils.ts
```
