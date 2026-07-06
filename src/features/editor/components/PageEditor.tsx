import { useEffect, useRef } from "react"
import { useParams } from "react-router-dom"
import Header from "@/components/ui/Header"
import { usePageSettings } from "@/features/editor/contexts/usePageSettings"
import { useAppStore } from "@/store"
import { getPlainText } from "@/features/editor/lib/caret"
import BlockEditor from "./BlockEditor"
import styles from "./PageEditor.module.css"

const fontMap = {
  default: "var(--font-default)",
  serif: "var(--font-serif)",
  mono: "var(--font-mono)",
} as const

const sizeMap = {
  small: "var(--font-size-sm)",
  normal: "var(--font-size-md)",
} as const

export default function PageEditor() {
  const { pageId } = useParams<{ pageId: string }>()
  const page = useAppStore((s) => (pageId ? s.pages[pageId] : undefined))
  const updatePageTitle = useAppStore((s) => s.updatePageTitle)
  const { settings } = usePageSettings()
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = titleRef.current
    if (!el || document.activeElement === el) return
    if (el.innerText !== (page?.title ?? "Untitled")) {
      el.innerText = page?.title ?? "Untitled"
    }
  }, [page?.title])

  const handleTitleInput = () => {
    const el = titleRef.current
    if (!el || !pageId) return
    updatePageTitle(pageId, getPlainText(el))
  }

  if (!pageId) return null

  return (
    <div className={styles.root}>
      <Header pageId={pageId} />
      <div
        className={styles.wrapper}
        style={{
          fontFamily: fontMap[settings.fontFamily],
          fontSize: sizeMap[settings.fontSize],
        }}
      >
        <div
          className={`${styles.content} ${settings.fullWidth ? styles.fullWidth : styles.centered}`}
        >
          <h1
            ref={titleRef}
            className={styles.title}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Page title"
            onInput={handleTitleInput}
          />
          <BlockEditor pageId={pageId} />
        </div>
      </div>
    </div>
  )
}
