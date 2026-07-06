import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { NavLink } from "react-router-dom"
import { useAppStore } from "@/store"
import styles from "./PageTree.module.css"

interface PageTreeItemProps {
  pageId: string
  depth: number
  expanded: boolean
  hasChildren: boolean
  onToggle: () => void
  onAddChild: () => void
  onDelete: () => void
}

export default function PageTreeItem({
  pageId,
  depth,
  expanded,
  hasChildren,
  onToggle,
  onAddChild,
  onDelete,
}: PageTreeItemProps) {
  const page = useAppStore((s) => s.pages[pageId])
  const currentPageId = useAppStore((s) => s.currentPageId)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pageId })

  if (!page || page.isDeleted) return null

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    paddingLeft: depth * 12,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${styles.item} ${currentPageId === pageId ? styles.active : ""} ${isDragging ? styles.dragging : ""}`}
    >
      <button
        type="button"
        className={`${styles.toggle} ${!hasChildren ? styles.toggleHidden : ""}`}
        onClick={onToggle}
        aria-label={expanded ? "Collapse" : "Expand"}
        tabIndex={hasChildren ? 0 : -1}
      >
        {expanded ? "▾" : "▸"}
      </button>

      <button
        type="button"
        className={styles.dragHandle}
        aria-label="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>

      <NavLink to={`/page/${pageId}`} className={styles.link}>
        <span className={styles.icon}>{page.icon ?? "📄"}</span>
        <span className={styles.title}>{page.title}</span>
      </NavLink>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.actionBtn}
          onClick={onAddChild}
          aria-label="Add sub-page"
        >
          +
        </button>
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.danger}`}
          onClick={onDelete}
          aria-label="Delete page"
        >
          ×
        </button>
      </div>
    </div>
  )
}
