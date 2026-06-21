'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CheckCircle2, EyeOff, Trash2, AlertTriangle } from 'lucide-react'
import { updatePollStatus, deletePoll } from '@/app/admin/polls/actions'

interface PollActionsProps {
  pollId: string
  status: 'draft' | 'active' | 'ended' | 'revealed'
}

export function PollActions({ pollId, status }: PollActionsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handlePublish = async () => {
    setLoading('publish')
    const result = await updatePollStatus(pollId, 'active')
    setLoading(null)
    if (result.error) {
      toast.error(result.error._root?.[0] ?? 'Failed to publish poll')
    } else {
      toast.success('Poll is now live')
      router.refresh()
    }
  }

  const handleUnpublish = async () => {
    setLoading('unpublish')
    const result = await updatePollStatus(pollId, 'draft')
    setLoading(null)
    if (result.error) {
      toast.error(result.error._root?.[0] ?? 'Failed to unpublish poll')
    } else {
      toast.success('Poll moved back to draft')
      router.refresh()
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setLoading('delete')
    const result = await deletePoll(pollId)
    setLoading(null)
    if (result.error) {
      toast.error(result.error._root?.[0] ?? 'Failed to delete poll')
      setConfirmDelete(false)
    } else {
      toast.success('Poll deleted')
      router.push('/admin/polls')
    }
  }

  if (status === 'draft') {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={handlePublish}
          disabled={loading === 'publish'}
          className="inline-flex items-center gap-2 h-9 px-4 bg-[#2563EB] text-white text-small font-medium rounded-md hover:bg-[#1D4ED8] disabled:opacity-50 disabled:pointer-events-none transition-colors"
        >
          <CheckCircle2 className="w-4 h-4" />
          {loading === 'publish' ? 'Publishing...' : 'Publish Poll'}
        </button>

        <button
          onClick={handleDelete}
          disabled={loading === 'delete'}
          className={`inline-flex items-center gap-2 h-9 px-4 text-small font-medium rounded-md border transition-colors disabled:opacity-50 disabled:pointer-events-none ${
            confirmDelete
              ? 'bg-[#DC2626] text-white border-[#DC2626] hover:bg-[#B91C1C]'
              : 'bg-white text-[#DC2626] border-[#FECACA] hover:bg-[#FEF2F2]'
          }`}
        >
          {confirmDelete ? (
            <>
              <AlertTriangle className="w-4 h-4" />
              {loading === 'delete' ? 'Deleting...' : 'Confirm Delete'}
            </>
          ) : (
            <>
              <Trash2 className="w-4 h-4" />
              Delete Poll
            </>
          )}
        </button>

        {confirmDelete && (
          <button
            onClick={() => setConfirmDelete(false)}
            className="text-small text-[#475569] hover:text-[#0F172A] transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    )
  }

  if (status === 'active') {
    return (
      <button
        onClick={handleUnpublish}
        disabled={loading === 'unpublish'}
        className="inline-flex items-center gap-2 h-9 px-4 bg-white text-[#475569] text-small font-medium border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] disabled:opacity-50 disabled:pointer-events-none transition-colors"
      >
        <EyeOff className="w-4 h-4" />
        {loading === 'unpublish' ? 'Unpublishing...' : 'Unpublish'}
      </button>
    )
  }

  return null
}
