export type PollType = 'single' | 'multiple' | 'ranked' | 'yesno' | 'rating'
export type PollStatus = 'draft' | 'active' | 'ended' | 'revealed'
export type UserRole = 'admin' | 'voter'

export interface Poll {
  id: string
  title: string
  description: string | null
  type: PollType
  status: PollStatus
  startAt: Date
  endAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface PollOption {
  id: string
  pollId: string
  text: string
  position: number
}

export interface VoteResult {
  optionId: string
  optionText: string
  count: number
  percentage: number
}
