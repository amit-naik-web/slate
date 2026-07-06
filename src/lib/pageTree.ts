import type { NormalizedPages, Page } from "@/types"

export function deriveRootPageIds(pages: NormalizedPages): string[] {
  return Object.values(pages)
    .filter((p) => !p.isDeleted && p.parentId === null)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((p) => p.id)
}

export function getPageBreadcrumbs(
  pageId: string,
  pages: NormalizedPages
): Page[] {
  const crumbs: Page[] = []
  let current = pages[pageId]

  while (current && !current.isDeleted) {
    crumbs.unshift(current)
    current = current.parentId ? pages[current.parentId] : undefined
  }

  return crumbs
}

export function collectDescendantIds(
  pageId: string,
  pages: NormalizedPages
): string[] {
  const ids: string[] = []
  const page = pages[pageId]
  if (!page) return ids

  for (const childId of page.children) {
    ids.push(childId, ...collectDescendantIds(childId, pages))
  }

  return ids
}

export function getSiblingIds(
  parentId: string | null,
  pages: NormalizedPages,
  rootPageIds: string[]
): string[] {
  if (parentId === null) return rootPageIds
  return pages[parentId]?.children ?? []
}
