import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import { useAppStore } from "@/store"
import type { BlockType } from "@/types"
import { defaultBlockTypeAfter } from "@/features/editor/lib/blocks"
import { focusElement } from "@/features/editor/lib/caret"
import Block from "./Block"
import styles from "./BlockEditor.module.css"

interface BlockEditorProps {
  pageId: string
}

export default function BlockEditor({ pageId }: BlockEditorProps) {
  const page = useAppStore((s) => s.pages[pageId])
  const blocks = useAppStore((s) => s.blocks)
  const ensurePageBlocks = useAppStore((s) => s.ensurePageBlocks)
  const updateBlockContent = useAppStore((s) => s.updateBlockContent)
  const updateBlockType = useAppStore((s) => s.updateBlockType)
  const updateBlockProps = useAppStore((s) => s.updateBlockProps)
  const addBlockAfter = useAppStore((s) => s.addBlockAfter)
  const removeBlock = useAppStore((s) => s.removeBlock)
  const mergeWithPrevious = useAppStore((s) => s.mergeWithPrevious)

  const pendingFocusRef = useRef<{ id: string; atEnd: boolean } | null>(null)
  const blockIds = useMemo(
    () => page?.blockIds ?? [],
    [page?.blockIds]
  )

  useEffect(() => {
    ensurePageBlocks(pageId)
  }, [pageId, ensurePageBlocks])

  useLayoutEffect(() => {
    const pending = pendingFocusRef.current
    if (!pending) return

    const el = document.querySelector(
      `[data-block-id="${pending.id}"] [contenteditable]`
    ) as HTMLElement | null
    if (!el) return

    pendingFocusRef.current = null
    focusElement(el, pending.atEnd)
  }, [blockIds])

  const focusBlock = (blockId: string, atEnd = true) => {
    const applyFocus = () => {
      const el = document.querySelector(
        `[data-block-id="${blockId}"] [contenteditable]`
      ) as HTMLElement | null
      if (el) focusElement(el, atEnd)
    }

    if (blockIds.includes(blockId)) {
      requestAnimationFrame(applyFocus)
      return
    }

    pendingFocusRef.current = { id: blockId, atEnd }
  }

  const getAdjacentBlockId = (blockId: string, direction: -1 | 1) => {
    const index = blockIds.indexOf(blockId)
    return blockIds[index + direction] ?? null
  }

  const handleEnter = (blockId: string) => {
    const block = blocks[blockId]
    if (!block) return
    const newType = defaultBlockTypeAfter(block.type)
    const newId = addBlockAfter(pageId, blockId, newType)
    focusBlock(newId, false)
  }

  const handleBackspace = (
    blockId: string,
    isEmpty: boolean,
    atStart: boolean
  ) => {
    if (!atStart) return

    if (isEmpty) {
      const focusId = removeBlock(pageId, blockId)
      if (focusId) focusBlock(focusId, true)
      return
    }

    const focusId = mergeWithPrevious(pageId, blockId)
    if (focusId) focusBlock(focusId, true)
  }

  const handleArrowUp = (blockId: string) => {
    const prevId = getAdjacentBlockId(blockId, -1)
    if (prevId) focusBlock(prevId, false)
  }

  const handleArrowDown = (blockId: string) => {
    const nextId = getAdjacentBlockId(blockId, 1)
    if (nextId) focusBlock(nextId, false)
  }

  const handleTab = (blockId: string, reverse: boolean) => {
    const nextId = getAdjacentBlockId(blockId, reverse ? -1 : 1)
    if (nextId) focusBlock(nextId, false)
  }

  const handleTypeChange = (blockId: string, type: BlockType) => {
    updateBlockType(blockId, type)
    focusBlock(blockId, true)
  }

  if (!page) return null

  return (
    <div className={styles.editor} role="group" aria-label="Page content">
      {blockIds.map((blockId) => {
        const block = blocks[blockId]
        if (!block) return null

        return (
          <Block
            key={blockId}
            block={block}
            blockIds={blockIds}
            allBlocks={blocks}
            onContentChange={updateBlockContent}
            onTypeChange={handleTypeChange}
            onToggleTodo={(id, checked) =>
              updateBlockProps(id, { checked })
            }
            onEnter={handleEnter}
            onBackspace={handleBackspace}
            onArrowUp={handleArrowUp}
            onArrowDown={handleArrowDown}
            onTab={handleTab}
          />
        )
      })}
    </div>
  )
}
