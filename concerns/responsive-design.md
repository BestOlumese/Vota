# Concern: Responsive Design
## Vota Voting Platform

---

## Breakpoints

```
Mobile:  < 640px   sm
Tablet:  640–1024px  md / lg
Desktop: > 1024px  xl
```

---

## Admin Layout (Responsive)

```
Desktop (>1024px):
  - Fixed 240px sidebar + content area

Tablet (640-1024px):
  - Collapsed sidebar with toggle button
  - Sidebar slides in as overlay

Mobile (<640px):
  - No sidebar — hamburger menu at top
  - Full-width content
```

---

## Voter Layout (Responsive)

```
All sizes:
  - Top navigation bar (64px)
  - Content: max-w-4xl, px-4 (mobile), px-6 (desktop), mx-auto

Mobile voting UI:
  - Single column options
  - Large tap targets (min 44px height)
  - Yes/No buttons: full width, stacked vertically
```

---

## Minimum Tap Target Size

All interactive elements must be at least 44×44px on mobile. This is critical for voting buttons.

```tsx
// Vote option — minimum height 44px
<label className="flex items-center gap-3 p-3 min-h-[44px] border rounded-lg cursor-pointer">
```

---

## Form Layouts

```
Mobile: Single column, full-width inputs
Desktop: Can use 2-column grid for date pickers
```

---

## Table Responsiveness

Admin tables on mobile:
- Hide non-critical columns
- Show title + status + action
- Use card view below 640px instead of table

```tsx
// Hide on mobile
<th className="hidden md:table-cell">Created At</th>
<td className="hidden md:table-cell">{poll.createdAt}</td>
```

---

## Font Sizes on Mobile

All text must be readable without zooming. Minimum font size: 13px on any real content (11px only for meta/timestamp labels).

---

## Images and Media

No images or videos in the core app. Icons only via Lucide React (SVG — always crisp on all screens).

---

## Testing Responsive Design

Test every new page at these widths:
- 375px (iPhone SE)
- 768px (iPad)
- 1280px (Desktop)

Use Chrome DevTools responsive mode. The voting flow must work perfectly at 375px.
