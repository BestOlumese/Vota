# Feature: Export System

## Access
Admin only. Only for revealed polls.

## PDF Export
- Route: `GET /api/export/[pollId]/pdf`
- Library: `jsPDF` + `jspdf-autotable`
- File: `vota-[slug]-results.pdf`
- Contents: header, poll info, results table, turnout, timestamp

## Excel Export
- Route: `GET /api/export/[pollId]/excel`
- Library: `xlsx` (SheetJS)
- File: `vota-[slug]-results.xlsx`
- Sheets: Summary + (optionally) Raw Data

## Security
Both routes check:
1. `session.user.role === 'admin'`
2. `poll.status === 'revealed'`

Return 401 or 404 otherwise. No exceptions.

## File Delivery
Stream response directly — do NOT save to disk or temp storage.
