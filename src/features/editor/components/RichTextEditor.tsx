import { useEffect, useRef } from "react"
import { useEditor, EditorContent, type Editor } from "@tiptap/react"
import type { BlockType } from "@/types"
import { getRichTextExtensions } from "@/features/editor/lib/richTextExtensions"
import { matchMarkdownBlockShortcut } from "@/features/editor/lib/markdownShortcuts"
import { parseSlashQuery } from "@/features/editor/lib/slashCommands"
import styles from "./Block.module.css"

interface RichTextEditorProps {
  blockId: string
  content: string
  placeholder: string
  contentClassName: string
  onContentChange: (blockId: string, content: string) => void
  onEditorReady: (blockId: string, editor: Editor | null) => void
  onSlashState: (
    blockId: string,
    query: string | null,
    position: { top: number; left: number } | null
  ) => void
  onMarkdownBlockType: (blockId: string, type: BlockType) => void
  onEnter: (blockId: string) => void
  onBackspace: (blockId: string, isEmpty: boolean, atStart: boolean) => void
  onArrowUp: (blockId: string) => void
  onArrowDown: (blockId: string) => void
  onTab: (blockId: string, reverse: boolean) => void
}

export default function RichTextEditor({
  blockId,
  content,
  placeholder,
  contentClassName,
  onContentChange,
  onEditorReady,
  onSlashState,
  onMarkdownBlockType,
  onEnter,
  onBackspace,
  onArrowUp,
  onArrowDown,
  onTab,
}: RichTextEditorProps) {
  const editorRef = useRef<Editor | null>(null)
  const blockIdRef = useRef(blockId)

  useEffect(() => {
    blockIdRef.current = blockId
  }, [blockId])

  const editor = useEditor({
    extensions: getRichTextExtensions(placeholder),
    content: content || "",
    editorProps: {
      attributes: {
        class: `${styles.tiptap} ${contentClassName}`,
      },
      handleKeyDown: (_view, event) => {
        const ed = editorRef.current
        if (!ed) return false
        const id = blockIdRef.current

        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault()
          onEnter(id)
          return true
        }

        if (event.key === "Backspace") {
          const atStart = ed.state.selection.from <= 1
          const isEmpty = ed.isEmpty
          if (atStart) {
            event.preventDefault()
            onBackspace(id, isEmpty, atStart)
            return true
          }
        }

        if (event.key === "ArrowUp" && ed.state.selection.from <= 1) {
          event.preventDefault()
          onArrowUp(id)
          return true
        }

        if (event.key === "ArrowDown") {
          const atEnd = ed.state.selection.from >= ed.state.doc.content.size
          if (atEnd) {
            event.preventDefault()
            onArrowDown(id)
            return true
          }
        }

        if (event.key === "Tab") {
          event.preventDefault()
          onTab(id, event.shiftKey)
          return true
        }

        return false
      },
    },
    onUpdate: ({ editor: ed }) => {
      const id = blockIdRef.current
      const html = ed.getHTML()
      const text = ed.getText()

      onContentChange(id, html)

      const blockType = matchMarkdownBlockShortcut(text)
      if (blockType) {
        ed.commands.clearContent()
        onMarkdownBlockType(id, blockType)
        return
      }

      const slashQuery = parseSlashQuery(text)
      if (slashQuery !== null) {
        const { from } = ed.state.selection
        const coords = ed.view.coordsAtPos(from)
        onSlashState(id, slashQuery, {
          top: coords.bottom + 6,
          left: coords.left,
        })
      } else {
        onSlashState(id, null, null)
      }
    },
    onFocus: ({ editor: ed }) => onEditorReady(blockIdRef.current, ed),
    onBlur: () => onSlashState(blockIdRef.current, null, null),
  })

  useEffect(() => {
    editorRef.current = editor
    if (!editor) return
    onEditorReady(blockId, editor)
    return () => onEditorReady(blockId, null)
  }, [editor, blockId, onEditorReady])

  useEffect(() => {
    if (!editor || editor.isFocused) return
    const current = editor.getHTML()
    if (current !== content) {
      editor.commands.setContent(content || "", { emitUpdate: false })
    }
  }, [content, editor])

  if (!editor) return null

  return <EditorContent editor={editor} />
}
