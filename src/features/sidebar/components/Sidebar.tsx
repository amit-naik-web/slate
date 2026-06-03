import { useState } from "react"
import { useTheme } from "@/features/theme/useTheme"
import styles from "./Sidebar.module.css"

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { theme, toggleTheme } = useTheme()

  return (
    <aside
      className={styles.sidebar}
      style={{ width: collapsed ? 0 : "var(--sidebar-width)" }}
    >
      <div className={styles.top}>
        <span className={styles.logo}>Slate</span>
        <div className={styles.actions}>
          <button
            className={styles.iconBtn}
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button
            className={styles.iconBtn}
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
        </div>
      </div>

      <nav className={styles.nav}>
        <p className={styles.placeholder}>Pages — coming Phase 3</p>
      </nav>
    </aside>
  )
}