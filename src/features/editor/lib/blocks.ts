import type { Block, BlockProps, BlockType } from "@/types"

export const BLOCK_PLACEHOLDERS: Record<BlockType, string> = {
  paragraph: "Type '/' for commands",
  heading_1: "Heading 1",
  heading_2: "Heading 2",
  heading_3: "Heading 3",
  bulleted_list: "List item",
  numbered_list: "List item",
  todo: "To-do",
  code: "Code",
  quote: "Quote",
  divider: "",
  image: "Image",
  file: "File",
}

export const EDITABLE_BLOCK_TYPES: BlockType[] = [
  "paragraph",
  "heading_1",
  "heading_2",
  "heading_3",
  "bulleted_list",
  "numbered_list",
  "todo",
  "code",
  "quote",
]

export function createBlock(
  pageId: string,
  type: BlockType = "paragraph",
  content = "",
  props?: BlockProps
): Block {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    type,
    content,
    children: [],
    parentId: null,
    pageId,
    createdAt: now,
    updatedAt: now,
    props: type === "todo" ? { checked: false, ...props } : props,
  }
}

export function defaultBlockTypeAfter(type: BlockType): BlockType {
  if (type.startsWith("heading_")) return "paragraph"
  if (type === "bulleted_list") return "bulleted_list"
  if (type === "numbered_list") return "numbered_list"
  if (type === "todo") return "todo"
  return "paragraph"
}

export function getNumberedListIndex(
  blockIds: string[],
  blocks: Record<string, Block>,
  blockId: string
): number {
  const index = blockIds.indexOf(blockId)
  if (index === -1) return 1

  let num = 1
  for (let i = index - 1; i >= 0; i--) {
    const id = blockIds[i]
    if (blocks[id]?.type === "numbered_list") num++
    else break
  }
  return num
}
