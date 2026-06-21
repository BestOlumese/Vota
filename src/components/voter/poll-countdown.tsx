'use client'
import { useEffect, useState } from 'react'
import { Timer } from 'lucide-react'

function getRemainingParts(endAt: Date) {
  const diff = endAt.getTime() - Date.now()
  if (diff <= 0) return null
  const days    = Math.floor(diff / 86_400_000)
  const hours   = Math.floor((diff % 86_400_000) / 3_600_000)
  const minutes = Math.floor((diff % 3_600_000) / 60_000)
  const seconds = Math.floor((diff % 60_000) / 1_000)
  return { days, hours, minutes, seconds }
}

export function PollCountdown({ endAt }: { endAt: string }) {
  const endDate = new Date(endAt)
  const [parts, setParts] = useState(() => getRemainingParts(endDate))

  useEffect(() => {
    const id = setInterval(() => setParts(getRemainingParts(endDate)), 1_000)
    return () => clearInterval(id)
  }, [endAt]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!parts) {
    return (
      <span className="text-white/60 text-small">Voting closed</span>
    )
  }

  const segments =
    parts.days > 0
      ? `${parts.days}d ${parts.hours}h ${parts.minutes}m`
      : parts.hours > 0
      ? `${parts.hours}h ${parts.minutes}m ${parts.seconds}s`
      : `${parts.minutes}m ${parts.seconds}s`

  return (
    <span className="flex items-center gap-1.5 text-white/90 text-small">
      <Timer className="w-3.5 h-3.5 text-white/60" />
      {segments} left
    </span>
  )
}
