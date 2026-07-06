import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { arrayMove } from "@dnd-kit/sortable"
import {
  NormalizedBlocks,
  NormalizedPages,
  Page,
  PageSettings,
  User,
} from "@/types"
import { createDefaultPage } from "@/lib/createPage"
import {
  collectDescendantIds,
  deriveRootPageIds,
  getSiblingIds,
} from "@/lib/pageTree"

interface AppState {
  blocks: NormalizedBlocks
  pages: NormalizedPages
  rootPageIds: string[]
  currentPageId: string | null
  user: User | null

  initializePages: () => void
  setCurrentPage: (pageId: string) => void
  ensurePage: (pageId: string, parentId?: string | null) => void
  addPage: (parentId?: string | null) => string
  deletePage: (pageId: string) => void
  reorderPages: (
    parentId: string | null,
    activeId: string,
    overId: string
  ) => void
  upsertBlock: (block: import("@/types").Block) => void
  deleteBlock: (blockId: string) => void
  upsertPage: (page: Page) => void
  updatePageSettings: (pageId: string, updates: Partial<PageSettings>) => void
  setUser: (user: User) => void
}

function removeFromSiblingList(
  list: string[],
  pageId: string
): string[] {
  return list.filter((id) => id !== pageId)
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        blocks: {},
        pages: {},
        rootPageIds: [],
        currentPageId: null,
        user: null,

        initializePages: () =>
          set(
            (state) => {
              const pages = { ...state.pages }
              let rootPageIds = [...state.rootPageIds]

              if (!pages.home) {
                const home = createDefaultPage("home")
                pages.home = home
                if (!rootPageIds.includes("home")) {
                  rootPageIds = ["home", ...rootPageIds]
                }
              }

              if (rootPageIds.length === 0) {
                rootPageIds = deriveRootPageIds(pages)
              }

              return { pages, rootPageIds }
            },
            false,
            "initializePages"
          ),

        setCurrentPage: (pageId) =>
          set({ currentPageId: pageId }, false, "setCurrentPage"),

        ensurePage: (pageId, parentId = null) =>
          set(
            (state) => {
              if (state.pages[pageId]) return state

              const page = createDefaultPage(pageId, { parentId })
              const pages = { ...state.pages, [pageId]: page }

              if (parentId && pages[parentId]) {
                pages[parentId] = {
                  ...pages[parentId],
                  children: [...pages[parentId].children, pageId],
                  updatedAt: new Date().toISOString(),
                }
                return { pages }
              }

              return {
                pages,
                rootPageIds: state.rootPageIds.includes(pageId)
                  ? state.rootPageIds
                  : [...state.rootPageIds, pageId],
              }
            },
            false,
            "ensurePage"
          ),

        addPage: (parentId = null) => {
          const id = crypto.randomUUID()
          get().ensurePage(id, parentId)
          return id
        },

        deletePage: (pageId) =>
          set(
            (state) => {
              const page = state.pages[pageId]
              if (!page) return state

              const toDelete = [pageId, ...collectDescendantIds(pageId, state.pages)]
              const pages = { ...state.pages }

              for (const id of toDelete) {
                delete pages[id]
              }

              let rootPageIds = state.rootPageIds
              if (page.parentId === null) {
                rootPageIds = removeFromSiblingList(rootPageIds, pageId)
              } else if (pages[page.parentId]) {
                pages[page.parentId] = {
                  ...pages[page.parentId],
                  children: removeFromSiblingList(
                    pages[page.parentId].children,
                    pageId
                  ),
                  updatedAt: new Date().toISOString(),
                }
              }

              const currentPageId =
                state.currentPageId &&
                toDelete.includes(state.currentPageId)
                  ? page.parentId ?? rootPageIds[0] ?? null
                  : state.currentPageId

              return { pages, rootPageIds, currentPageId }
            },
            false,
            "deletePage"
          ),

        reorderPages: (parentId, activeId, overId) =>
          set(
            (state) => {
              const siblings = getSiblingIds(
                parentId,
                state.pages,
                state.rootPageIds
              )
              const oldIndex = siblings.indexOf(activeId)
              const newIndex = siblings.indexOf(overId)
              if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
                return state
              }

              const reordered = arrayMove(siblings, oldIndex, newIndex)

              if (parentId === null) {
                return { rootPageIds: reordered }
              }

              const parent = state.pages[parentId]
              if (!parent) return state

              return {
                pages: {
                  ...state.pages,
                  [parentId]: {
                    ...parent,
                    children: reordered,
                    updatedAt: new Date().toISOString(),
                  },
                },
              }
            },
            false,
            "reorderPages"
          ),

        upsertBlock: (block) =>
          set(
            (state) => ({ blocks: { ...state.blocks, [block.id]: block } }),
            false,
            "upsertBlock"
          ),

        deleteBlock: (blockId) =>
          set(
            (state) => {
              const { [blockId]: removed, ...rest } = state.blocks
              void removed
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
