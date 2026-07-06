import { useEffect, type ReactNode } from "react"
import { PageSettingsContext } from "./PageSettingsContext"
import type { PageSettings } from "@/types"
import { DEFAULT_PAGE_SETTINGS } from "@/lib/createPage"
import { useAppStore } from "@/store"

export function PageSettingsProvider({
  children,
  pageId,
}: {
  children: ReactNode
  pageId: string
}) {
  const page = useAppStore((s) => s.pages[pageId])
  const ensurePage = useAppStore((s) => s.ensurePage)
  const updatePageSettings = useAppStore((s) => s.updatePageSettings)
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)

  useEffect(() => {
    ensurePage(pageId)
    setCurrentPage(pageId)
  }, [pageId, ensurePage, setCurrentPage])

  const settings: PageSettings = page?.settings ?? DEFAULT_PAGE_SETTINGS

  const updateSettings = (updates: Partial<PageSettings>) => {
    ensurePage(pageId)
    updatePageSettings(pageId, updates)
  }

  return (
    <PageSettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </PageSettingsContext.Provider>
  )
}
