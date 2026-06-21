# Concern: Accessibility (a11y)
## Vota Voting Platform

---

## Minimum Requirements

All voting interfaces must meet WCAG 2.1 AA. Voting is a civic action — it must be accessible to everyone.

---

## Form Accessibility

```tsx
// Every form field needs an associated label
<label htmlFor="poll-title" className="text-small font-medium text-[#0F172A]">
  Poll title
</label>
<input
  id="poll-title"
  aria-describedby="title-hint"
  {...register('title')}
/>
<p id="title-hint" className="text-caption text-[#94A3B8]">
  Max 200 characters
</p>
```

---

## Button Accessibility

```tsx
// Loading buttons must update aria-busy
<button
  type="submit"
  disabled={isLoading}
  aria-busy={isLoading}
  aria-label="Submit your vote"
>
  {isLoading ? 'Submitting...' : 'Submit Vote'}
</button>
```

---

## Error Messages

```tsx
// Errors must be announced to screen readers
<div role="alert" aria-live="assertive">
  {error && <p className="text-small text-[#DC2626]">{error}</p>}
</div>
```

---

## Color Contrast

All text must meet 4.5:1 contrast ratio against background:
- Primary text `#0F172A` on `#FFFFFF` — passes ✅
- Secondary text `#475569` on `#FFFFFF` — passes ✅
- Muted text `#94A3B8` on `#FFFFFF` — FAILS — only use for decorative/non-critical text
- White text on `#2563EB` — passes ✅
- White text on `#0F2B5B` — passes ✅

---

## Vote UI Accessibility

- Radio buttons and checkboxes must be keyboard navigable
- Star rating must be operable by keyboard (arrow keys)
- Drag-to-rank must have an accessible alternative (number input fallback)
- All interactive elements must have visible focus rings
- Focus ring color: `focus-visible:ring-[#2563EB]`

---

## Keyboard Navigation Order

Every page must have a logical tab order. Use `tabIndex` sparingly — only when DOM order doesn't match visual order.
