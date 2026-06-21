'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { castVote } from '@/app/(voter)/polls/[id]/vote/actions'
import SubmitButton from './submit-button'

type Option = { id: string; text: string }

function SortableItem({ option, rank }: { option: Option; rank: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: option.id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 50 : undefined }}
      className={`flex items-center gap-3 p-4 bg-white border-2 rounded-xl transition-shadow ${
        isDragging ? 'border-[#2563EB] shadow-lg' : 'border-[#E2E8F0]'
      }`}
    >
      <div className="w-7 h-7 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center shrink-0">
        <span className="text-caption font-bold text-[#2563EB]">{rank}</span>
      </div>
      <span className="flex-1 text-body text-[#0F172A]">{option.text}</span>
      <button
        {...attributes}
        {...listeners}
        type="button"
        aria-label="Drag to reorder"
        className="touch-none text-[#94A3B8] hover:text-[#475569] cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-5 h-5" />
      </button>
    </div>
  )
}

type Props = { pollId: string; options: Option[] }

export function RankedVote({ pollId, options }: Props) {
  const router = useRouter()
  const [items, setItems]         = useState<Option[]>(options)
  const [isLoading, setIsLoading] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIdx = prev.findIndex((o) => o.id === active.id)
        const newIdx = prev.findIndex((o) => o.id === over.id)
        return arrayMove(prev, oldIdx, newIdx)
      })
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    const result = await castVote({
      pollId,
      selections: items.map((opt, idx) => ({ optionId: opt.id, rank: idx + 1 })),
    })

    if (!result.success) {
      toast.error(result.error)
      setIsLoading(false)
      return
    }

    toast.success('Your ranking has been submitted!')
    router.replace(`/polls/${pollId}`)
  }

  return (
    <div className="space-y-3">
      <p className="text-small text-[#475569]">Drag to rank your preferences. #1 is your top choice.</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((o) => o.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {items.map((opt, idx) => (
              <SortableItem key={opt.id} option={opt} rank={idx + 1} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <SubmitButton disabled={false} isLoading={isLoading} onClick={handleSubmit} label="Submit Ranking" />
    </div>
  )
}
