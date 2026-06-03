import { useContext } from "react"
import { PageSettingsContext } from "./PageSettingsContext"

export function usePageSettings() {
  const ctx = useContext(PageSettingsContext)
  if (!ctx) throw new Error("usePageSettings must be used inside PageSettingsProvider")
  return ctx
}