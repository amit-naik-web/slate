import type { BlockType } from "@/types"

export interface SlashCommand {
  id: string
  label: string
  description: string
  type: BlockType
  icon: string
  keywords: string[]
}

export const SLASH_COMMANDS: SlashCommand[] = [
  {
    id: "paragraph",
    label: "Text",
    description: "Plain paragraph",
    type: "paragraph",
    icon: "¶",
    keywords: ["text", "paragraph", "p"],
  },
  {
    id: "heading_1",
    label: "Heading 1",
    description: "Large section heading",
    type: "heading_1",
    icon: "H1",
    keywords: ["heading", "h1", "title"],
  },
  {
    id: "heading_2",
    label: "Heading 2",
    description: "Medium section heading",
    type: "heading_2",
    icon: "H2",
    keywords: ["heading", "h2", "subtitle"],
  },
  {
    id: "heading_3",
    label: "Heading 3",
    description: "Small section heading",
    type: "heading_3",
    icon: "H3",
    keywords: ["heading", "h3"],
  },
  {
    id: "bulleted_list",
    label: "Bullet list",
    description: "Unordered list item",
    type: "bulleted_list",
    icon: "•",
    keywords: ["bullet", "list", "ul"],
  },
  {
    id: "numbered_list",
    label: "Numbered list",
    description: "Ordered list item",
    type: "numbered_list",
    icon: "1.",
    keywords: ["numbered", "list", "ol"],
  },
  {
    id: "todo",
    label: "To-do",
    description: "Checkbox task item",
    type: "todo",
    icon: "☐",
    keywords: ["todo", "task", "checkbox"],
  },
  {
    id: "code",
    label: "Code",
    description: "Code snippet block",
    type: "code",
    icon: "</>",
    keywords: ["code", "snippet"],
  },
  {
    id: "quote",
    label: "Quote",
    description: "Indented quotation",
    type: "quote",
    icon: "❝",
    keywords: ["quote", "blockquote"],
  },
]

export function filterSlashCommands(query: string): SlashCommand[] {
  const q = query.toLowerCase().trim()
  if (!q) return SLASH_COMMANDS

  return SLASH_COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(q) ||
      cmd.keywords.some((kw) => kw.includes(q))
  )
}

export function parseSlashQuery(text: string): string | null {
  const match = text.match(/\/([\w]*)$/)
  return match ? match[1] : null
}

export function stripSlashCommand(text: string): string {
  return text.replace(/\/\w*$/, "").trim()
}
