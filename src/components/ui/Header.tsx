import { usePageSettings } from "@/features/editor/contexts/usePageSettings"
import styles from "./Header.module.css"

interface HeaderProps {
  title: string
}

export default function Header({ title }: HeaderProps) {
  const { settings, updateSettings } = usePageSettings()

  return (
    <header className={styles.header}>
      <div className={styles.breadcrumb}>
        <span>{title}</span>
      </div>

      <div className={styles.controls}>
        <select
          className={styles.select}
          value={settings.fontFamily}
          aria-label="Font family"
          onChange={(e) =>
            updateSettings({
              fontFamily: e.target.value as "default" | "serif" | "mono",
            })
          }
        >
          <option value="default">Default</option>
          <option value="serif">Serif</option>
          <option value="mono">Mono</option>
        </select>

        <select
          className={styles.select}
          value={settings.fontSize}
          aria-label="Font size"
          onChange={(e) =>
            updateSettings({
              fontSize: e.target.value as "normal" | "small",
            })
          }
        >
          <option value="normal">Normal</option>
          <option value="small">Small</option>
        </select>

        <button
          className={`${styles.toggleBtn} ${settings.fullWidth ? styles.active : ""}`}
          onClick={() => updateSettings({ fullWidth: !settings.fullWidth })}
          aria-label="Toggle full width"
          aria-pressed={settings.fullWidth}
        >
          {settings.fullWidth ? "⊡ Centered" : "⊞ Full width"}
        </button>

        <span className={styles.saved}>Saved</span>
      </div>
    </header>
  )
}
