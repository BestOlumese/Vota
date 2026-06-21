# Feature: Shareable Result Links

## URL Pattern
`/results/[slug]`
Example: `/results/board-election-june-2026`

## Access Rules
- No login required
- Public page
- 404 if poll not found OR status !== 'revealed'
- Never redirect to login — just 404

## Slug Rules
- Auto-generated from title at creation
- Lowercase, hyphens, max 50 chars
- Unique across all polls
- NEVER editable after creation

## Open Graph Meta
```typescript
// generateMetadata must return title + openGraph for social sharing
title: `${poll.title} — Vota Results`
openGraph.title: `${poll.title} — Poll Results`
openGraph.description: 'View official poll results on Vota'
```

## Share Button
Copies `window.location.href` to clipboard.
Shows "Copied!" for 2 seconds after click.
Uses `navigator.clipboard.writeText()`.
