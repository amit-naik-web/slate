// ─── Block ────────────────────────────────────────────────────────────────────

export type BlockType =
  | "paragraph"
  | "heading_1"
  | "heading_2"
  | "heading_3"
  | "bulleted_list"
  | "numbered_list"
  | "todo"
  | "code"
  | "quote"
  | "divider"
  | "image"
  | "file"

export interface Block {
  id: string
  type: BlockType
  content: string           // raw text content
  children: string[]        // array of child Block ids
  parentId: string | null   // null if top-level
  pageId: string
  createdAt: string
  updatedAt: string
  props?: BlockProps        // type-specific extra data
}

export interface BlockProps {
  checked?: boolean         // for todo blocks
  language?: string         // for code blocks
  url?: string              // for image/file blocks
  level?: 1 | 2 | 3        // for headings
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export interface Page {
  id: string
  title: string
  icon?: string             // emoji
  coverImage?: string       // url
  parentId: string | null   // null = root page
  children: string[]        // child page ids
  blockIds: string[]        // ordered list of top-level block ids
  workspaceId: string
  createdBy: string         // user id
  createdAt: string
  updatedAt: string
  isDeleted: boolean
  settings: PageSettings
}

export interface PageSettings {
  fontFamily: "default" | "serif" | "mono"
  fontSize: "small" | "normal"
  fullWidth: boolean
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  name: string
  email: string
  avatarUrl?: string
  workspaceId: string
  role: "owner" | "editor" | "viewer"
  createdAt: string
}

// ─── Workspace ────────────────────────────────────────────────────────────────

export interface Workspace {
  id: string
  name: string
  icon?: string
  members: string[]         // user ids
  rootPageIds: string[]     // top-level pages
  createdAt: string
}

// ─── Normalized state shape ────────────────────────────────────────────────────
// This is how Zustand will store everything — flat maps, not nested arrays

export interface NormalizedBlocks {
  [blockId: string]: Block
}

export interface NormalizedPages {
  [pageId: string]: Page
}