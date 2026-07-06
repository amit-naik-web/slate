import { useEffect, type ReactNode } from "react"
import { PageSettingsContext } from "./PageSettingsContext"
import type { PageSettings } from "@/types"
import { createDefaultPage, DEFAULT_PAGE_SETTINGS } from "@/lib/createPage"
import { useAppStore } from "@/store"

export function PageSettingsProvider({
  children,
  pageId,
}: {
  children: ReactNode
  pageId: string
}) {
  const page = useAppStore((s) => s.pages[pageId])
  const upsertPage = useAppStore((s) => s.upsertPage)
  const updatePageSettings = useAppStore((s) => s.updatePageSettings)
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)

  useEffect(() => {
    if (!useAppStore.getState().pages[pageId]) {
      upsertPage(createDefaultPage(pageId))
    }
    setCurrentPage(pageId)
  }, [pageId, upsertPage, setCurrentPage])

  const settings: PageSettings = page?.settings ?? DEFAULT_PAGE_SETTINGS

  const updateSettings = (updates: Partial<PageSettings>) => {
    if (!page) {
      upsertPage(createDefaultPage(pageId, updates))
      return
    }
    updatePageSettings(pageId, updates)
  }

  return (
    <PageSettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </PageSettingsContext.Provider>
  )
}
