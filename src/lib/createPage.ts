import type { Page, PageSettings } from "@/types"

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  fontFamily: "default",
  fontSize: "normal",
  fullWidth: false,
}

export function createDefaultPage(
  id: string,
  settings?: Partial<PageSettings>
): Page {
  const now = new Date().toISOString()
  return {
    id,
    title: id === "home" ? "Home" : "Untitled",
    parentId: null,
    children: [],
    blockIds: [],
    workspaceId: "default",
    createdBy: "local",
    createdAt: now,
    updatedAt: now,
    isDeleted: false,
    settings: { ...DEFAULT_PAGE_SETTINGS, ...settings },
  }
}
