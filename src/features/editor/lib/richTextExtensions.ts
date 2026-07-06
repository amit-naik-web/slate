import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import Highlight from "@tiptap/extension-highlight"
import Placeholder from "@tiptap/extension-placeholder"

export function getRichTextExtensions(placeholder: string) {
  return [
    StarterKit.configure({
      heading: false,
      hardBreak: false,
      codeBlock: false,
      blockquote: false,
    }),
    Underline,
    Highlight.configure({ multicolor: false }),
    Placeholder.configure({ placeholder }),
  ]
}
