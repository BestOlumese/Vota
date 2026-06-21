import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface UIStore {
  isSidebarOpen: boolean
  activePollId: string | null
  resultViewMode: 'bar' | 'pie'
  toggleSidebar: () => void
  setActivePoll: (id: string | null) => void
  setResultViewMode: (mode: 'bar' | 'pie') => void
}

export const useUIStore = create<UIStore>()(
  devtools(
    (set) => ({
      isSidebarOpen: true,
      activePollId: null,
      resultViewMode: 'bar',
      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setActivePoll: (id) => set({ activePollId: id }),
      setResultViewMode: (mode) => set({ resultViewMode: mode }),
    }),
    { name: 'vota-ui' }
  )
)
