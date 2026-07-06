export function isCaretAtStart(element: HTMLElement): boolean {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return true

  const range = selection.getRangeAt(0)
  if (!element.contains(range.startContainer)) return true

  const preRange = range.cloneRange()
  preRange.selectNodeContents(element)
  preRange.setEnd(range.startContainer, range.startOffset)
  return preRange.toString().length === 0
}

export function isCaretAtEnd(element: HTMLElement): boolean {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return true

  const range = selection.getRangeAt(0)
  if (!element.contains(range.endContainer)) return true

  const postRange = range.cloneRange()
  postRange.selectNodeContents(element)
  postRange.setStart(range.endContainer, range.endOffset)
  return postRange.toString().length === 0
}

export function focusElement(element: HTMLElement, atEnd = false) {
  element.focus()
  const selection = window.getSelection()
  if (!selection) return

  const range = document.createRange()
  range.selectNodeContents(element)
  range.collapse(!atEnd)
  selection.removeAllRanges()
  selection.addRange(range)
}

export function getPlainText(element: HTMLElement): string {
  return element.innerText.replace(/\n$/, "")
}
