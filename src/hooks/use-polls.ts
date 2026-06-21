import { useQuery } from '@tanstack/react-query'

export type PollListItem = {
  id: string
  title: string
  description: string | null
  type: string
  status: 'active' | 'ended' | 'revealed'
  slug: string
  startAt: string
  endAt: string
  voteCount: number
  hasVoted: boolean
}

export type PollOption = {
  id: string
  text: string
  position: number
  voteCount?: number
  percentage?: number
}

export type PollDetail = {
  id: string
  title: string
  description: string | null
  type: string
  status: string
  slug: string
  startAt: string
  endAt: string
  options: PollOption[]
  totalVotes: number
  hasVoted: boolean
  userSelections: string[]
}

export type MyVoteResult = {
  optionId: string
  optionText: string
  voteCount: number
  percentage: number
  isYourChoice: boolean
}

export type MyVoteItem = {
  voteId:      string
  pollId:      string
  pollTitle:   string
  pollStatus:  'active' | 'ended' | 'revealed'
  pollType:    string
  pollSlug:    string
  votedAt:     string
  yourChoices: string[]
  results?:    MyVoteResult[]
}

type PollsParams = {
  page?:   number
  status?: string
  sort?:   string
}

export type PollsPage = {
  data:       PollListItem[]
  total:      number
  page:       number
  pageSize:   number
  totalPages: number
}

export function usePolls({ page = 1, status, sort }: PollsParams = {}) {
  return useQuery<PollsPage>({
    queryKey: ['polls', { page, status: status ?? 'all', sort: sort ?? 'ending-soonest' }],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page) })
      if (status) params.set('status', status)
      if (sort)   params.set('sort', sort)
      const res = await fetch(`/api/polls?${params}`)
      if (!res.ok) throw new Error('Failed to fetch polls')
      return res.json()
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  })
}

export function usePoll(pollId: string) {
  return useQuery<PollDetail>({
    queryKey: ['poll', pollId],
    queryFn: async () => {
      const res = await fetch(`/api/polls/${pollId}`)
      if (!res.ok) throw new Error('Failed to fetch poll')
      return res.json()
    },
  })
}

export function useMyVotes() {
  return useQuery<MyVoteItem[]>({
    queryKey: ['my-votes'],
    queryFn: async () => {
      const res = await fetch('/api/my-votes')
      if (!res.ok) throw new Error('Failed to fetch votes')
      return res.json()
    },
    staleTime: 60_000,
  })
}
