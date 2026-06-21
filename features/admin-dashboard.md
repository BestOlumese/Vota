# Feature: Admin Dashboard

## Layout
Navy sidebar (240px fixed) + surface main area.
Sidebar collapses on tablet (< 1024px).

## Sidebar Nav
- /admin/dashboard — Overview
- /admin/polls — All polls
- /admin/voters — Voter registry

## Sidebar Styles
```
bg: #0F2B5B (navy)
Active item: bg-[#1A3B7A] text-white
Inactive item: text-[#93C5FD] hover:bg-[#1A3B7A]
Logo: text-white text-h3
```

## Dashboard Stats (4 cards)
- Total Polls
- Active Polls
- Registered Voters
- Total Votes Cast

## Polls Table Columns
Title | Type | Status | Votes | End Date | Actions

## Actions per Poll
- Draft: View, Edit, Delete
- Active: View stats
- Revealed: View results, Export PDF, Export Excel

## Voter Table Columns
Name | Email | Verified | Joined | Polls Voted In
