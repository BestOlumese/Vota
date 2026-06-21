# Feature: Voter Dashboard

## What Voters See
- Active polls only (status = 'active')
- Their voting history (own selections only)
- Revealed results (via public /results/[slug])

## Voter CANNOT see
- Draft polls
- Ended polls (status = 'ended')
- Other voters' selections — EVER
- Results before status = 'revealed'

## Poll Card Info
- Poll title + type label
- Status badge
- "Voted" badge if already voted
- Time remaining
- "Vote Now" or "View My Vote" CTA

## After Voting
Redirect: `/polls/[id]?voted=true`
Show: confirmation + their selections + poll end date

## My Votes Page (/my-votes)
List of all polls voter has participated in:
- Poll title
- Their selection(s)
- Vote timestamp
- Link to results (if revealed)
