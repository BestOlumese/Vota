# STYLES.md — Vota Design System
## No AI Slop. No Generic Designs. Follow This Exactly.

> **If you are about to write a gradient hero section, a purple CTA button, a card with a drop shadow, or anything that looks like a Vercel/Linear clone — STOP. Read this file.**

---

## 1. Design Language

**Vota's visual identity: Corporate authority, not startup cool.**

Vota serves organizations — churches, companies, schools — that need to trust what they're looking at. Every design decision must communicate:
- **Clarity** — the user always knows what to do next
- **Authority** — this is a serious tool, not a toy
- **Restraint** — white space is content; use it aggressively
- **Precision** — numbers, statuses, and results must be immediately legible

**The three words that must describe every screen: Clean. Structured. Trustworthy.**

---

## 2. Color System

### 2.1 CSS Variables (Tailwind v4 — globals.css)

```css
/* src/styles/globals.css */
@import "tailwindcss";

@theme {
  /* Primary — Deep Navy Blue */
  --color-primary:          #0F2B5B;
  --color-primary-hover:    #1A3B7A;
  --color-primary-active:   #0A1E40;
  --color-primary-fg:       #FFFFFF;

  /* Accent — Bright Blue (CTAs, links, focus) */
  --color-accent:           #2563EB;
  --color-accent-hover:     #1D4ED8;
  --color-accent-light:     #EFF6FF;
  --color-accent-fg:        #FFFFFF;

  /* Backgrounds */
  --color-bg:               #FFFFFF;
  --color-surface:          #F8FAFC;
  --color-surface-raised:   #F1F5F9;

  /* Borders */
  --color-border:           #E2E8F0;
  --color-border-strong:    #CBD5E1;
  --color-border-focus:     #2563EB;

  /* Text */
  --color-text:             #0F172A;
  --color-text-secondary:   #475569;
  --color-text-muted:       #94A3B8;
  --color-text-disabled:    #CBD5E1;
  --color-text-inverse:     #FFFFFF;

  /* Status — Semantic */
  --color-success:          #16A34A;
  --color-success-bg:       #F0FDF4;
  --color-success-border:   #BBF7D0;
  --color-warning:          #D97706;
  --color-warning-bg:       #FFFBEB;
  --color-warning-border:   #FDE68A;
  --color-error:            #DC2626;
  --color-error-bg:         #FEF2F2;
  --color-error-border:     #FECACA;
  --color-info:             #0284C7;
  --color-info-bg:          #F0F9FF;
  --color-info-border:      #BAE6FD;

  /* Poll Status Colors */
  --color-poll-draft:       #6366F1;
  --color-poll-draft-bg:    #EEF2FF;
  --color-poll-active:      #16A34A;
  --color-poll-active-bg:   #F0FDF4;
  --color-poll-ended:       #DC2626;
  --color-poll-ended-bg:    #FEF2F2;
  --color-poll-revealed:    #0284C7;
  --color-poll-revealed-bg: #F0F9FF;

  /* Typography */
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;

  /* Radii */
  --radius-sm:   4px;
  --radius-md:   8px;
  --radius-lg:   12px;
  --radius-xl:   16px;
  --radius-full: 9999px;

  /* Shadows — minimal and purposeful */
  --shadow-sm:  0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md:  0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07);
  --shadow-lg:  0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05);
}
```

### 2.2 Color Usage Rules

| Color | Use For | Never Use For |
|---|---|---|
| `primary` (#0F2B5B) | Headings, navbar bg, admin sidebar | Body text, hover states |
| `accent` (#2563EB) | Primary buttons, links, active states | Decorative elements |
| `accent-light` (#EFF6FF) | Button hover bg, info highlights | Page backgrounds |
| `surface` (#F8FAFC) | Page background, sidebar bg | Cards that need to stand out |
| `surface-raised` (#F1F5F9) | Table row hover, secondary cards | Primary cards |
| `border` (#E2E8F0) | All borders and dividers | Text |
| `text-secondary` (#475569) | Subtitles, labels, helper text | Primary content |
| `text-muted` (#94A3B8) | Timestamps, meta info, placeholders | Anything important |

---

## 3. Typography

### 3.1 Font Setup

```typescript
// src/app/layout.tsx
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
```

### 3.2 Type Scale

```
Display:  36px / 600 weight / -0.02em letter-spacing / 1.2 line-height
H1:       30px / 600 weight / -0.01em
H2:       24px / 600 weight / -0.01em
H3:       20px / 500 weight
H4:       16px / 500 weight
Body:     15px / 400 weight / 1.6 line-height
Small:    13px / 400 weight
Label:    12px / 500 weight / 0.03em letter-spacing / uppercase
Caption:  11px / 400 weight / text-muted
```

### 3.3 Tailwind Typography Classes (use these, not ad-hoc)

```
text-display    → 36px, semibold, tight
text-h1         → 30px, semibold, tight
text-h2         → 24px, semibold
text-h3         → 20px, medium
text-h4         → 16px, medium
text-body       → 15px, normal
text-small      → 13px, normal
text-label      → 12px, medium, uppercase, tracking-wider
text-caption    → 11px, normal, text-muted
```

Define in globals.css:
```css
@layer components {
  .text-display { font-size: 36px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; }
  .text-h1      { font-size: 30px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.25; }
  .text-h2      { font-size: 24px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; }
  .text-h3      { font-size: 20px; font-weight: 500; line-height: 1.4; }
  .text-h4      { font-size: 16px; font-weight: 500; line-height: 1.5; }
  .text-body    { font-size: 15px; font-weight: 400; line-height: 1.6; }
  .text-small   { font-size: 13px; font-weight: 400; line-height: 1.5; }
  .text-label   { font-size: 12px; font-weight: 500; letter-spacing: 0.03em; text-transform: uppercase; }
  .text-caption { font-size: 11px; font-weight: 400; }
}
```

---

## 4. Spacing System

Use Tailwind's default spacing scale but follow these conventions:

```
Page padding:         px-6 py-6 (desktop), px-4 py-4 (mobile)
Card padding:         p-5 or p-6
Section gap:          gap-6 or gap-8
Component inner gap:  gap-3 or gap-4
Tight components:     gap-2
Inline elements:      gap-1.5
Form fields gap:      space-y-4
Dividers:             my-6
```

---

## 5. Component Patterns

### 5.1 Primary Button

```tsx
// ✅ CORRECT — Vota primary button
<button className="
  inline-flex items-center justify-center gap-2
  h-10 px-4
  bg-[#2563EB] text-white text-sm font-medium
  rounded-md
  hover:bg-[#1D4ED8]
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2
  disabled:opacity-50 disabled:pointer-events-none
  transition-colors duration-150
">
  Create Poll
</button>

// ❌ WRONG — Generic gradient purple button with shadow
<button className="bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg rounded-full px-8 py-3">
```

### 5.2 Danger/Destructive Button

```tsx
<button className="
  inline-flex items-center gap-2
  h-10 px-4
  bg-white text-[#DC2626] text-sm font-medium
  border border-[#FECACA]
  rounded-md
  hover:bg-[#FEF2F2]
  transition-colors duration-150
">
  Delete Poll
</button>
```

### 5.3 Page Card / Content Card

```tsx
<div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
  {/* content */}
</div>
```

**No drop shadows on content cards. Use borders only.**

### 5.4 Stat/Metric Card

```tsx
<div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-5">
  <p className="text-label text-[#94A3B8]">Total Votes</p>
  <p className="text-h1 text-[#0F172A] mt-1">1,247</p>
  <p className="text-small text-[#475569] mt-1">+12% from last poll</p>
</div>
```

### 5.5 Poll Status Badge

```tsx
const STATUS_STYLES = {
  draft:    'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]',
  active:   'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]',
  ended:    'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  revealed: 'bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]',
}

function StatusBadge({ status }: { status: keyof typeof STATUS_STYLES }) {
  const labels = {
    draft: 'Draft',
    active: 'Active',
    ended: 'Ended',
    revealed: 'Results Live',
  }
  return (
    <span className={`
      inline-flex items-center text-label px-2.5 py-0.5 rounded-full
      ${STATUS_STYLES[status]}
    `}>
      {labels[status]}
    </span>
  )
}
```

### 5.6 Form Field

```tsx
<div className="space-y-1.5">
  <label className="text-small font-medium text-[#0F172A]">
    Poll Title
  </label>
  <input
    className="
      w-full h-10 px-3
      bg-white border border-[#E2E8F0]
      rounded-md text-body text-[#0F172A]
      placeholder:text-[#94A3B8]
      focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent
      disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]
      transition-shadow duration-150
    "
    placeholder="Enter poll title"
  />
  <p className="text-caption text-[#94A3B8]">Max 200 characters</p>
</div>
```

### 5.7 Admin Sidebar

```tsx
// bg-[#0F2B5B] — deep navy sidebar
// Active nav item: bg-[#1A3B7A] text-white
// Inactive nav item: text-[#93C5FD] hover:bg-[#1A3B7A] hover:text-white
// Logo: text-white text-h3
```

### 5.8 Data Table

```tsx
<table className="w-full text-small">
  <thead>
    <tr className="border-b border-[#E2E8F0]">
      <th className="text-left text-label text-[#94A3B8] py-3 px-4 font-medium">
        Poll Title
      </th>
    </tr>
  </thead>
  <tbody className="divide-y divide-[#E2E8F0]">
    <tr className="hover:bg-[#F8FAFC] transition-colors">
      <td className="py-3.5 px-4 text-body text-[#0F172A]">...</td>
    </tr>
  </tbody>
</table>
```

### 5.9 Page Header Pattern

```tsx
// Every main page uses this header
<div className="border-b border-[#E2E8F0] bg-white px-6 py-5">
  <div className="flex items-center justify-between max-w-7xl mx-auto">
    <div>
      <h1 className="text-h2 text-[#0F172A]">Polls</h1>
      <p className="text-small text-[#475569] mt-0.5">
        Manage all your voting polls
      </p>
    </div>
    <PrimaryButton>Create Poll</PrimaryButton>
  </div>
</div>
```

---

## 6. Layout Rules

### 6.1 Admin Layout

```
┌─────────────────────────────────────────────────────┐
│  SIDEBAR (240px fixed)  │  MAIN CONTENT             │
│  bg: #0F2B5B            │  bg: #F8FAFC              │
│                         │  ┌─────────────────────┐  │
│  Logo                   │  │  Page Header (white) │  │
│  Nav links              │  └─────────────────────┘  │
│  User info at bottom    │  ┌─────────────────────┐  │
│                         │  │  Content (p-6)       │  │
└─────────────────────────│──└─────────────────────┘──┘
```

### 6.2 Voter Layout

```
┌─────────────────────────────────────────────────────┐
│  TOP NAV (64px)  —  white bg, border-bottom         │
│  Logo + Nav links + User avatar                     │
├─────────────────────────────────────────────────────┤
│  MAIN CONTENT  bg: #F8FAFC                          │
│  max-w-4xl mx-auto px-6 py-8                        │
└─────────────────────────────────────────────────────┘
```

### 6.3 Auth Layout

```
Centered card, max-w-sm, mx-auto, mt-20
Card: bg-white, border, rounded-xl, p-8
Logo centered at top of card
```

---

## 7. Charts & Data Visualization (Recharts)

```tsx
// Colors for chart segments — always use these in order
const CHART_COLORS = [
  '#2563EB', // accent blue
  '#0F2B5B', // primary navy
  '#16A34A', // success green
  '#D97706', // warning amber
  '#0284C7', // info teal
  '#6366F1', // indigo
  '#DC2626', // error red
  '#94A3B8', // neutral
]

// Bar chart style
<Bar dataKey="votes" fill="#2563EB" radius={[4, 4, 0, 0]} />

// Always use these tooltip styles
<Tooltip
  contentStyle={{
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)',
    fontSize: '13px',
  }}
/>
```

---

## 8. Anti-Patterns — What Vota Does NOT Look Like

```
❌ Gradient backgrounds (use flat colors only)
❌ Drop shadows on cards (use borders)
❌ Colorful hero sections (auth and landing are clean white/navy)
❌ Rounded pill buttons (use radius-md: 8px)
❌ Dark mode (light mode only per spec)
❌ Animations on page load (subtle hover transitions only)
❌ Multiple competing accent colors (blue is the only accent)
❌ Full-bleed colored sections
❌ Emojis in the UI
❌ Sans-serif fonts mixed with display fonts
❌ Border radius > 16px on any element that isn't a pill badge
❌ Box shadows > shadow-md
❌ Text smaller than 11px
❌ Purple, pink, or orange as primary UI colors
❌ Glassmorphism effects
❌ Progress bars as the primary chart type for poll results
```

---

## 9. Responsive Breakpoints

```
Mobile:  < 640px   → single column, stacked nav
Tablet:  640–1024px → collapsible sidebar or top nav
Desktop: > 1024px  → full sidebar layout
```

**Minimum viable mobile state:** All admin pages must be at least readable on a tablet. The voter voting flow must work fully on mobile.

---

## 10. Icon System

Use **Lucide React** (already included by shadcn/ui):

```tsx
import { BarChart3, Users, CheckCircle2, Clock, AlertCircle, Download } from 'lucide-react'

// Standard icon sizes
<Icon className="w-4 h-4" />   // inline, small
<Icon className="w-5 h-5" />   // default UI
<Icon className="w-6 h-6" />   // section headers
```

**Never use emoji as icons. Never mix icon libraries.**

---

*This is the Vota visual contract. When in doubt: remove decoration, add whitespace, increase contrast.*
