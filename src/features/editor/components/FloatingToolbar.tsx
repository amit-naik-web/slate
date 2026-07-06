import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import type { Editor } from "@tiptap/react"
import styles from "./FloatingToolbar.module.css"

interface FloatingToolbarProps {
  editor: Editor | null
}

export default function FloatingToolbar({ editor }: FloatingToolbarProps) {
  const [, setTick] = useState(0)

  useEffect(() => {
    if (!editor) return

    const update = () => setTick((t) => t + 1)
    editor.on("selectionUpdate", update)
    editor.on("transaction", update)
    return () => {
      editor.off("selectionUpdate", update)
      editor.off("transaction", update)
    }
  }, [editor])

  if (!editor || editor.state.selection.empty) return null

  const { from, to } = editor.state.selection
  const start = editor.view.coordsAtPos(from)
  const end = editor.view.coordsAtPos(to)
  const position = {
    top: Math.min(start.top, end.top) - 44,
    left: (start.left + end.left) / 2,
  }

  const btn = (label: ReactNode, active: boolean, action: () => void) => (
    <button
      type="button"
      className={`${styles.btn} ${active ? styles.active : ""}`}
      onMouseDown={(e) => {
        e.preventDefault()
        action()
      }}
    >
      {label}
    </button>
  )

  return createPortal(
    <div
      className={styles.toolbar}
      style={{
        top: position.top,
        left: position.left,
        transform: "translateX(-50%)",
      }}
      role="toolbar"
      aria-label="Text formatting"
    >
      {btn("B", editor.isActive("bold"), () =>
        editor.chain().focus().toggleBold().run()
      )}
      {btn("I", editor.isActive("italic"), () =>
        editor.chain().focus().toggleItalic().run()
      )}
      {btn("U", editor.isActive("underline"), () =>
        editor.chain().focus().toggleUnderline().run()
      )}
      {btn("H", editor.isActive("highlight"), () =>
        editor.chain().focus().toggleHighlight().run()
      )}
      {btn(<code>{"{}"}</code>, editor.isActive("code"), () =>
        editor.chain().focus().toggleCode().run()
      )}
    </div>,
    document.body
  )
}
