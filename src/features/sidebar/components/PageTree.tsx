import { useCallback, useEffect, useMemo, useState } from "react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { useNavigate } from "react-router-dom"
import { useAppStore } from "@/store"
import { getPageBreadcrumbs } from "@/lib/pageTree"
import PageTreeItem from "./PageTreeItem"
import styles from "./PageTree.module.css"

interface PageTreeListProps {
  parentId: string | null
  depth: number
  isExpanded: (pageId: string) => boolean
  onToggle: (pageId: string) => void
  onAddChild: (parentId: string) => void
  onDelete: (pageId: string) => void
}

function PageTreeList({
  parentId,
  depth,
  isExpanded,
  onToggle,
  onAddChild,
  onDelete,
}: PageTreeListProps) {
  const pages = useAppStore((s) => s.pages)
  const rootPageIds = useAppStore((s) => s.rootPageIds)

  const pageIds = useMemo(() => {
    const ids = parentId === null ? rootPageIds : (pages[parentId]?.children ?? [])
    return ids.filter((id) => pages[id] && !pages[id].isDeleted)
  }, [parentId, rootPageIds, pages])

  if (pageIds.length === 0) return null

  return (
    <SortableContext items={pageIds} strategy={verticalListSortingStrategy}>
      <div className={styles.list}>
        {pageIds.map((pageId) => {
          const page = pages[pageId]
          const hasChildren = page.children.some(
            (id) => pages[id] && !pages[id].isDeleted
          )
          const expanded = isExpanded(pageId)

          return (
            <div key={pageId}>
              <PageTreeItem
                pageId={pageId}
                depth={depth}
                expanded={expanded}
                hasChildren={hasChildren}
                onToggle={() => onToggle(pageId)}
                onAddChild={() => onAddChild(pageId)}
                onDelete={() => onDelete(pageId)}
              />
              {expanded && hasChildren && (
                <div className={styles.children}>
                  <PageTreeList
                    parentId={pageId}
                    depth={depth + 1}
                    isExpanded={isExpanded}
                    onToggle={onToggle}
                    onAddChild={onAddChild}
                    onDelete={onDelete}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </SortableContext>
  )
}

export default function PageTree() {
  const navigate = useNavigate()
  const pages = useAppStore((s) => s.pages)
  const rootPageIds = useAppStore((s) => s.rootPageIds)
  const currentPageId = useAppStore((s) => s.currentPageId)
  const initializePages = useAppStore((s) => s.initializePages)
  const addPage = useAppStore((s) => s.addPage)
  const deletePage = useAppStore((s) => s.deletePage)
  const reorderPages = useAppStore((s) => s.reorderPages)

  const [expandedOverrides, setExpandedOverrides] = useState<
    Record<string, boolean>
  >({})

  useEffect(() => {
    initializePages()
  }, [initializePages])

  const pathIds = useMemo(() => {
    if (!currentPageId) return new Set<string>()
    return new Set(
      getPageBreadcrumbs(currentPageId, pages).map((page) => page.id)
    )
  }, [currentPageId, pages])

  const isExpanded = useCallback(
    (pageId: string) => {
      if (pageId in expandedOverrides) return expandedOverrides[pageId]
      return pathIds.has(pageId)
    },
    [expandedOverrides, pathIds]
  )

  const handleToggle = (pageId: string) => {
    setExpandedOverrides((prev) => ({
      ...prev,
      [pageId]: !isExpanded(pageId),
    }))
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleAddRoot = () => {
    const id = addPage(null)
    navigate(`/page/${id}`)
  }

  const handleAddChild = (parentId: string) => {
    setExpandedOverrides((prev) => ({ ...prev, [parentId]: true }))
    const id = addPage(parentId)
    navigate(`/page/${id}`)
  }

  const handleDelete = (pageId: string) => {
    const page = pages[pageId]
    if (!page) return

    const isCurrentPage = currentPageId === pageId
    const fallbackId = page.parentId ?? rootPageIds.find((id) => id !== pageId)

    deletePage(pageId)

    if (isCurrentPage && fallbackId) {
      navigate(`/page/${fallbackId}`)
    } else if (isCurrentPage) {
      navigate("/page/home")
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const activeId = String(active.id)
    const overId = String(over.id)
    const activePage = pages[activeId]
    const overPage = pages[overId]

    if (!activePage || !overPage) return
    if (activePage.parentId !== overPage.parentId) return

    reorderPages(activePage.parentId, activeId, overId)
  }

  const visibleRoots = rootPageIds.filter(
    (id) => pages[id] && !pages[id].isDeleted
  )

  return (
    <div className={styles.pageTree}>
      <div className={styles.navHeader}>
        <span className={styles.navLabel}>Pages</span>
        <button
          type="button"
          className={styles.addBtn}
          onClick={handleAddRoot}
          aria-label="Add page"
        >
          +
        </button>
      </div>

      {visibleRoots.length === 0 ? (
        <p className={styles.empty}>No pages yet</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <PageTreeList
            parentId={null}
            depth={0}
            isExpanded={isExpanded}
            onToggle={handleToggle}
            onAddChild={handleAddChild}
            onDelete={handleDelete}
          />
        </DndContext>
      )}
    </div>
  )
}
