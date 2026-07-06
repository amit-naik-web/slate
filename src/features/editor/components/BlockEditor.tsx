import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import type { Editor } from "@tiptap/react"
import { useAppStore } from "@/store"
import type { BlockType } from "@/types"
import { defaultBlockTypeAfter } from "@/features/editor/lib/blocks"
import {
  type SlashCommand,
  stripSlashCommand,
} from "@/features/editor/lib/slashCommands"
import { focusElement } from "@/features/editor/lib/caret"
import Block from "./Block"
import SlashCommandMenu from "./SlashCommandMenu"
import FloatingToolbar from "./FloatingToolbar"
import styles from "./BlockEditor.module.css"

interface SlashMenuState {
  blockId: string
  query: string
  top: number
  left: number
}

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

  const editorsRef = useRef(new Map<string, Editor>())
  const pendingFocusRef = useRef<{ id: string; atEnd: boolean } | null>(null)
  const [activeEditor, setActiveEditor] = useState<Editor | null>(null)
  const [slashMenu, setSlashMenu] = useState<SlashMenuState | null>(null)

  const blockIds = useMemo(() => page?.blockIds ?? [], [page?.blockIds])

  useEffect(() => {
    ensurePageBlocks(pageId)
  }, [pageId, ensurePageBlocks])

  const focusBlockInternal = useCallback((blockId: string, atEnd = true) => {
    const editor = editorsRef.current.get(blockId)
    if (editor) {
      editor.commands.focus(atEnd ? "end" : "start")
      return
    }

    const el = document.querySelector(
      `[data-block-id="${blockId}"] [contenteditable]`
    ) as HTMLElement | null
    if (el) focusElement(el, atEnd)
  }, [])

  useLayoutEffect(() => {
    const pending = pendingFocusRef.current
    if (!pending) return
    focusBlockInternal(pending.id, pending.atEnd)
    pendingFocusRef.current = null
  }, [blockIds, focusBlockInternal])

  const focusBlock = (blockId: string, atEnd = true) => {
    if (blockIds.includes(blockId)) {
      requestAnimationFrame(() => focusBlockInternal(blockId, atEnd))
      return
    }
    pendingFocusRef.current = { id: blockId, atEnd }
  }

  const handleEditorReady = useCallback((blockId: string, editor: Editor | null) => {
    if (editor) {
      editorsRef.current.set(blockId, editor)
      setActiveEditor(editor)
    } else {
      editorsRef.current.delete(blockId)
      setActiveEditor((prev) => {
        if (prev && !prev.isDestroyed && prev.isFocused) return prev
        const focused = [...editorsRef.current.values()].find((e) => e.isFocused)
        return focused ?? null
      })
    }
  }, [])

  const handleSlashState = useCallback(
    (
      blockId: string,
      query: string | null,
      position: { top: number; left: number } | null
    ) => {
      if (query === null || !position) {
        setSlashMenu(null)
        return
      }
      setSlashMenu({
        blockId,
        query,
        top: position.top,
        left: position.left,
      })
    },
    []
  )

  const handleSlashSelect = (command: SlashCommand) => {
    if (!slashMenu) return

    const { blockId } = slashMenu
    const editor = editorsRef.current.get(blockId)

    if (editor) {
      const plain = stripSlashCommand(editor.getText())
      updateBlockContent(blockId, plain ? `<p>${plain}</p>` : "")
      editor.commands.setContent(plain ? `<p>${plain}</p>` : "")
    }

    updateBlockType(blockId, command.type)
    if (command.type === "code") {
      const plain = editor?.getText() ?? ""
      updateBlockContent(blockId, plain)
      updateBlockProps(blockId, { language: "javascript" })
    }
    if (command.type === "todo") {
      updateBlockProps(blockId, { checked: false })
    }

    setSlashMenu(null)
    focusBlock(blockId, true)
  }

  const handleMarkdownBlockType = (blockId: string, type: BlockType) => {
    updateBlockContent(blockId, "")
    updateBlockType(blockId, type)
    if (type === "todo") {
      updateBlockProps(blockId, { checked: false })
    }
    setSlashMenu(null)
    focusBlock(blockId, false)
  }

  const getAdjacentBlockId = (blockId: string, direction: -1 | 1) => {
    const index = blockIds.indexOf(blockId)
    return blockIds[index + direction] ?? null
  }

  const handleEnter = (blockId: string) => {
    setSlashMenu(null)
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
    setSlashMenu(null)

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

  if (!page) return null

  return (
    <div className={styles.editor} role="group" aria-label="Page content">
      <FloatingToolbar editor={activeEditor} />

      {slashMenu && (
        <SlashCommandMenu
          key={slashMenu.query}
          query={slashMenu.query}
          position={{ top: slashMenu.top, left: slashMenu.left }}
          onSelect={handleSlashSelect}
          onClose={() => setSlashMenu(null)}
        />
      )}

      {blockIds.map((blockId) => {
        const block = blocks[blockId]
        if (!block) return null

        return (
          <Block
            key={blockId}
            block={block}
            blockIds={blockIds}
            allBlocks={blocks}
            onEditorReady={handleEditorReady}
            onSlashState={handleSlashState}
            onMarkdownBlockType={handleMarkdownBlockType}
            onContentChange={updateBlockContent}
            onToggleTodo={(id, checked) => updateBlockProps(id, { checked })}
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
