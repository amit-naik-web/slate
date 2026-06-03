import { createContext } from "react"
import type { PageSettings } from "@/types"

export interface PageSettingsContextValue {
  settings: PageSettings
  updateSettings: (updates: Partial<PageSettings>) => void
}

export const PageSettingsContext =
  createContext<PageSettingsContextValue | null>(null)