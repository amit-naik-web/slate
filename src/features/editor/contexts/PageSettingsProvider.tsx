import { useState, type ReactNode } from "react"
import { PageSettingsContext } from "./PageSettingsContext"
import type { PageSettings } from "@/types"

const defaults: PageSettings = {
  fontFamily: "default",
  fontSize:   "normal",
  fullWidth:  false,
}

export function PageSettingsProvider({
  children,
  initialSettings,
}: {
  children: ReactNode
  initialSettings?: Partial<PageSettings>
}) {
  const [settings, setSettings] = useState<PageSettings>({
    ...defaults,
    ...initialSettings,
  })

  const updateSettings = (updates: Partial<PageSettings>) =>
    setSettings((prev) => ({ ...prev, ...updates }))

  return (
    <PageSettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </PageSettingsContext.Provider>
  )
}