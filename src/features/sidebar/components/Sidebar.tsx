import { useState } from "react"
import { useTheme } from "@/features/theme/useTheme"
import styles from "./Sidebar.module.css"

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { theme, toggleTheme } = useTheme()

  return (
    <aside
      className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""}`}
      aria-label="Sidebar"
    >
      <div className={styles.top}>
        {!collapsed && <span className={styles.logo}>Slate</span>}
        <div className={styles.actions}>
          {!collapsed && (
            <button
              className={styles.iconBtn}
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
          )}
          <button
            className={styles.iconBtn}
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
          >
            ☰
          </button>
        </div>
      </div>

      {!collapsed && (
        <nav className={styles.nav}>
          <p className={styles.placeholder}>Pages — coming Phase 3</p>
        </nav>
      )}
    </aside>
  )
}
