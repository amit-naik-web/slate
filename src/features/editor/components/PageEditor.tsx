import { useParams } from "react-router-dom"
import Header from "@/components/ui/Header"
import { usePageSettings } from "@/features/editor/contexts/usePageSettings"
import { useAppStore } from "@/store"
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
  const { settings } = usePageSettings()

  return (
    <div className={styles.root}>
      <Header title={page?.title ?? "Untitled"} />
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
          <h1 className={styles.title}>{page?.title ?? "Untitled"}</h1>
          <p className={styles.placeholder}>
            Press / for commands — coming Phase 5
          </p>
        </div>
      </div>
    </div>
  )
}
