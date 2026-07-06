import type { Page, PageSettings } from "@/types"

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  fontFamily: "default",
  fontSize: "normal",
  fullWidth: false,
}

export function createDefaultPage(
  id: string,
  options?: {
    title?: string
    parentId?: string | null
    icon?: string
    settings?: Partial<PageSettings>
  }
): Page {
  const now = new Date().toISOString()
  const parentId = options?.parentId ?? null

  return {
    id,
    title: options?.title ?? (id === "home" ? "Home" : "Untitled"),
    icon: options?.icon ?? "📄",
    parentId,
    children: [],
    blockIds: [],
    workspaceId: "default",
    createdBy: "local",
    createdAt: now,
    updatedAt: now,
    isDeleted: false,
    settings: { ...DEFAULT_PAGE_SETTINGS, ...options?.settings },
  }
}
