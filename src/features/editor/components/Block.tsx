import { useEffect, useRef, type KeyboardEvent } from "react"
import type { Block as BlockModel, BlockType } from "@/types"
import type { Editor } from "@tiptap/react"
import {
  BLOCK_PLACEHOLDERS,
  getNumberedListIndex,
} from "@/features/editor/lib/blocks"
import {
  getPlainText,
  isCaretAtEnd,
  isCaretAtStart,
} from "@/features/editor/lib/caret"
import RichTextEditor from "./RichTextEditor"
import styles from "./Block.module.css"

interface BlockProps {
  block: BlockModel
  blockIds: string[]
  allBlocks: Record<string, BlockModel>
  onEditorReady: (blockId: string, editor: Editor | null) => void
  onSlashState: (
    blockId: string,
    query: string | null,
    position: { top: number; left: number } | null
  ) => void
  onMarkdownBlockType: (blockId: string, type: BlockType) => void
  onContentChange: (blockId: string, content: string) => void
  onToggleTodo: (blockId: string, checked: boolean) => void
  onEnter: (blockId: string) => void
  onBackspace: (blockId: string, isEmpty: boolean, atStart: boolean) => void
  onArrowUp: (blockId: string) => void
  onArrowDown: (blockId: string) => void
  onTab: (blockId: string, reverse: boolean) => void
}

export default function Block({
  block,
  blockIds,
  allBlocks,
  onEditorReady,
  onSlashState,
  onMarkdownBlockType,
  onContentChange,
  onToggleTodo,
  onEnter,
  onBackspace,
  onArrowUp,
  onArrowDown,
  onTab,
}: BlockProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const isCode = block.type === "code"

  useEffect(() => {
    if (isCode) return
    const el = contentRef.current
    if (!el || document.activeElement === el) return
    if (el.innerText !== block.content) {
      el.innerText = block.content
    }
  }, [block.content, isCode])

  const handleCodeInput = () => {
    const el = contentRef.current
    if (!el) return
    onContentChange(block.id, getPlainText(el))
  }

  const handleCodeKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = contentRef.current
    if (!el) return

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      onEnter(block.id)
      return
    }

    if (e.key === "Backspace") {
      const atStart = isCaretAtStart(el)
      const isEmpty = !getPlainText(el)
      if (atStart) {
        e.preventDefault()
        onBackspace(block.id, isEmpty, atStart)
      }
      return
    }

    if (e.key === "ArrowUp" && isCaretAtStart(el)) {
      e.preventDefault()
      onArrowUp(block.id)
      return
    }

    if (e.key === "ArrowDown" && isCaretAtEnd(el)) {
      e.preventDefault()
      onArrowDown(block.id)
      return
    }

    if (e.key === "Tab") {
      e.preventDefault()
      onTab(block.id, e.shiftKey)
    }
  }

  const listIndex = getNumberedListIndex(blockIds, allBlocks, block.id)
  const isTodo = block.type === "todo"
  const isChecked = block.props?.checked ?? false
  const contentClassName = styles[block.type] ?? styles.paragraph

  return (
    <div
      className={`${styles.block} ${isTodo && isChecked ? styles.todoChecked : ""}`}
      data-block-id={block.id}
    >
      {isTodo && (
        <input
          type="checkbox"
          className={styles.todoCheck}
          checked={isChecked}
          aria-label="Mark to-do complete"
          onChange={(e) => onToggleTodo(block.id, e.target.checked)}
        />
      )}

      {block.type === "bulleted_list" && (
        <span className={styles.marker} aria-hidden="true">
          •
        </span>
      )}

      {block.type === "numbered_list" && (
        <span className={styles.marker} aria-hidden="true">
          {listIndex}.
        </span>
      )}

      {isCode ? (
        <div className={styles.codeWrapper}>
          <span className={styles.codeLang}>
            {block.props?.language ?? "plain text"}
          </span>
          <div
            ref={contentRef}
            className={`${styles.content} ${styles.code}`}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            data-placeholder={BLOCK_PLACEHOLDERS.code}
            onInput={handleCodeInput}
            onKeyDown={handleCodeKeyDown}
          />
        </div>
      ) : (
        <div className={styles.richTextWrapper}>
          <RichTextEditor
            blockId={block.id}
            content={block.content}
            placeholder={BLOCK_PLACEHOLDERS[block.type]}
            contentClassName={contentClassName}
            onContentChange={onContentChange}
            onEditorReady={onEditorReady}
            onSlashState={onSlashState}
            onMarkdownBlockType={onMarkdownBlockType}
            onEnter={onEnter}
            onBackspace={onBackspace}
            onArrowUp={onArrowUp}
            onArrowDown={onArrowDown}
            onTab={onTab}
          />
        </div>
      )}
    </div>
  )
}
