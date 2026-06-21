# Feature: Results & Analytics

## Results Visibility Rule
```
poll.status === 'revealed' → show results
poll.status !== 'revealed' → return 403 or empty data
```
This rule applies at the API level, not just UI level.

## Chart Types
- Bar chart (default)
- Pie chart
- Donut chart
Toggle between them. State lives in Zustand UI store.

## Chart Colors (always use this order)
```typescript
const CHART_COLORS = [
  '#2563EB', '#0F2B5B', '#16A34A', '#D97706',
  '#0284C7', '#6366F1', '#DC2626', '#94A3B8',
]
```

## What Results Page Shows
1. Poll title + status badge
2. Total vote count
3. Chart (bar default, toggleable)
4. Per-option: count + percentage + progress bar
5. Turnout: votes cast / total eligible voters
6. Timestamp when revealed

## Turnout Calculation
```typescript
const turnoutRate = (totalVoteCast / totalRegisteredVoters) * 100
```
