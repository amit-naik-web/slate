import { useEffect, useRef, type KeyboardEvent } from "react"
import type { Block as BlockModel, BlockType } from "@/types"
import {
  BLOCK_PLACEHOLDERS,
  EDITABLE_BLOCK_TYPES,
  getNumberedListIndex,
} from "@/features/editor/lib/blocks"
import {
  getPlainText,
  isCaretAtEnd,
  isCaretAtStart,
} from "@/features/editor/lib/caret"
import styles from "./Block.module.css"

const TYPE_LABELS: Record<BlockType, string> = {
  paragraph: "Text",
  heading_1: "Heading 1",
  heading_2: "Heading 2",
  heading_3: "Heading 3",
  bulleted_list: "Bullet list",
  numbered_list: "Numbered list",
  todo: "To-do",
  code: "Code",
  quote: "Quote",
  divider: "Divider",
  image: "Image",
  file: "File",
}

interface BlockProps {
  block: BlockModel
  blockIds: string[]
  allBlocks: Record<string, BlockModel>
  onFocus?: (blockId: string) => void
  onContentChange: (blockId: string, content: string) => void
  onTypeChange: (blockId: string, type: BlockType) => void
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
  onFocus,
  onContentChange,
  onTypeChange,
  onToggleTodo,
  onEnter,
  onBackspace,
  onArrowUp,
  onArrowDown,
  onTab,
}: BlockProps) {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = contentRef.current
    if (!el || document.activeElement === el) return
    if (el.innerText !== block.content) {
      el.innerText = block.content
    }
  }, [block.content])

  const handleInput = () => {
    const el = contentRef.current
    if (!el) return
    onContentChange(block.id, getPlainText(el))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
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

  return (
    <div
      className={`${styles.block} ${isTodo && isChecked ? styles.todoChecked : ""}`}
      data-block-id={block.id}
    >
      <select
        className={styles.typeSelect}
        value={block.type}
        aria-label="Block type"
        onChange={(e) =>
          onTypeChange(block.id, e.target.value as BlockType)
        }
      >
        {EDITABLE_BLOCK_TYPES.map((type) => (
          <option key={type} value={type}>
            {TYPE_LABELS[type]}
          </option>
        ))}
      </select>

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

      {block.type === "code" ? (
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
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={() => onFocus?.(block.id)}
          />
        </div>
      ) : (
        <div
          ref={contentRef}
          className={`${styles.content} ${styles[block.type] ?? styles.paragraph}`}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          data-placeholder={BLOCK_PLACEHOLDERS[block.type]}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={() => onFocus?.(block.id)}
        />
      )}
    </div>
  )
}
