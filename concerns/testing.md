# Concern: Testing Strategy
## Vota Voting Platform

---

## Testing Layers

### 1. Type Checking (Zero Cost)
```bash
npx tsc --noEmit
```
Run before every commit.

### 2. Build Check (Catches Most Issues)
```bash
npm run build
```
Run before every phase transition. If build fails, do not proceed.

### 3. Manual Testing Checklist

Run through this after each phase:

**Auth:**
- [ ] Register new voter → verify email received
- [ ] Login before verify → redirected to /verify-email
- [ ] Verify email → auto-signed in to /dashboard
- [ ] Admin login → can access /admin
- [ ] Voter accessing /admin → redirected to /dashboard

**Polls:**
- [ ] Admin creates single-choice poll → appears in admin list
- [ ] Admin creates all 5 poll types without error
- [ ] Voter sees active polls on dashboard
- [ ] Voter votes → "Voted" badge appears
- [ ] Voter tries to vote twice → error message shown

**Results:**
- [ ] Voter cannot see results on ended poll
- [ ] Inngest auto-reveal fires → poll.status = 'revealed'
- [ ] Charts render correctly for each poll type
- [ ] PDF export downloads correctly
- [ ] Excel export downloads correctly
- [ ] Public results page loads without login

---

## Inngest Testing

```bash
# Run Inngest dev server alongside Next.js
npx inngest dev -u http://localhost:3000/api/inngest

# Open http://localhost:8288 to see function runs
# Manually send test events from the dashboard
```

Create a test poll with `endAt = 2 minutes from now`. Verify:
1. Inngest receives `poll/scheduled.end` event
2. `pollAutoReveal` function runs
3. `polls.status` in DB changes to `'revealed'`
4. Email notification Inngest event fires

---

## Common Test Scenarios

| Scenario | Expected |
|---|---|
| Voter votes on active poll | Success, voted badge shown |
| Voter votes twice | Error: "already voted" |
| Voter accesses ended poll results | "Results not yet available" |
| Admin deletes active poll | Error: cannot delete |
| Poll endAt passes | Inngest flips status to revealed |
| Public results page for draft poll | 404 |
