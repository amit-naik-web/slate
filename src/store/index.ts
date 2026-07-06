import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import {
  NormalizedBlocks,
  NormalizedPages,
  Page,
  PageSettings,
  User,
} from "@/types"

interface AppState {
  // ─── Data ──────────────────────────────────────────
  blocks: NormalizedBlocks
  pages: NormalizedPages
  currentPageId: string | null
  user: User | null

  // ─── Actions ───────────────────────────────────────
  setCurrentPage: (pageId: string) => void
  upsertBlock: (block: import("@/types").Block) => void
  deleteBlock: (blockId: string) => void
  upsertPage: (page: Page) => void
  updatePageSettings: (pageId: string, updates: Partial<PageSettings>) => void
  setUser: (user: User) => void
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        blocks: {},
        pages: {},
        currentPageId: null,
        user: null,

        setCurrentPage: (pageId) =>
          set({ currentPageId: pageId }, false, "setCurrentPage"),

        upsertBlock: (block) =>
          set(
            (state) => ({ blocks: { ...state.blocks, [block.id]: block } }),
            false,
            "upsertBlock"
          ),

        deleteBlock: (blockId) =>
          set(
            (state) => {
              const { [blockId]: _, ...rest } = state.blocks
              return { blocks: rest }
            },
            false,
            "deleteBlock"
          ),

        upsertPage: (page) =>
          set(
            (state) => ({ pages: { ...state.pages, [page.id]: page } }),
            false,
            "upsertPage"
          ),

        updatePageSettings: (pageId, updates) =>
          set(
            (state) => {
              const page = state.pages[pageId]
              if (!page) return state
              return {
                pages: {
                  ...state.pages,
                  [pageId]: {
                    ...page,
                    settings: { ...page.settings, ...updates },
                    updatedAt: new Date().toISOString(),
                  },
                },
              }
            },
            false,
            "updatePageSettings"
          ),

        setUser: (user) => set({ user }, false, "setUser"),
      }),
      { name: "slate-storage" }
    )
  )
)