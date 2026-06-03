import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { NormalizedBlocks, NormalizedPages, Page, User } from "@/types"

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

        setUser: (user) => set({ user }, false, "setUser"),
      }),
      { name: "slate-storage" }
    )
  )
)