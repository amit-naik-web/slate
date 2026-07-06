import type { BlockType } from "@/types"

interface MarkdownRule {
  pattern: RegExp
  type: BlockType
}

const RULES: MarkdownRule[] = [
  { pattern: /^### $/, type: "heading_3" },
  { pattern: /^## $/, type: "heading_2" },
  { pattern: /^# $/, type: "heading_1" },
  { pattern: /^- $/, type: "bulleted_list" },
  { pattern: /^1\. $/, type: "numbered_list" },
  { pattern: /^\[\] $/, type: "todo" },
  { pattern: /^> $/, type: "quote" },
]

export function matchMarkdownBlockShortcut(
  text: string
): BlockType | null {
  for (const rule of RULES) {
    if (rule.pattern.test(text)) return rule.type
  }
  return null
}
