import { useEffect, useState, useRef, type ReactNode } from "react"
import { ThemeContext, type Theme } from "./context"

const STORAGE_KEY = "slate-theme"

function getInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === "light" || stored === "dark") return stored
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)
  const isFirstRender = useRef(true)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", theme === "dark")
    localStorage.setItem(STORAGE_KEY, theme)
    if (isFirstRender.current) {
      requestAnimationFrame(() => root.classList.add("theme-ready"))
      isFirstRender.current = false
    }
  }, [theme])

  return (
    <ThemeContext.Provider value={{
      theme,
      setTheme: (t) => setThemeState(t),
      toggleTheme: () => setThemeState((p) => p === "light" ? "dark" : "light"),
    }}>
      {children}
    </ThemeContext.Provider>
  )
}