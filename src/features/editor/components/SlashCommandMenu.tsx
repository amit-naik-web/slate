import { useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import type { SlashCommand } from "@/features/editor/lib/slashCommands"
import { filterSlashCommands } from "@/features/editor/lib/slashCommands"
import styles from "./SlashCommandMenu.module.css"

interface SlashCommandMenuProps {
  query: string
  position: { top: number; left: number }
  onSelect: (command: SlashCommand) => void
  onClose: () => void
}

export default function SlashCommandMenu({
  query,
  position,
  onSelect,
  onClose,
}: SlashCommandMenuProps) {
  const commands = useMemo(() => filterSlashCommands(query), [query])
  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex =
    commands.length === 0 ? 0 : Math.min(activeIndex, commands.length - 1)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
        return
      }

      if (e.key === "ArrowDown") {
        e.preventDefault()
        setActiveIndex((i) => (i + 1) % Math.max(commands.length, 1))
        return
      }

      if (e.key === "ArrowUp") {
        e.preventDefault()
        setActiveIndex(
          (i) => (i - 1 + Math.max(commands.length, 1)) % Math.max(commands.length, 1)
        )
        return
      }

      if (e.key === "Enter") {
        e.preventDefault()
        const command = commands[safeIndex]
        if (command) onSelect(command)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [commands, safeIndex, onSelect, onClose])

  return createPortal(
    <div
      className={styles.menu}
      style={{ top: position.top, left: position.left }}
      role="listbox"
      aria-label="Slash commands"
    >
      {commands.length === 0 ? (
        <p className={styles.empty}>No commands found</p>
      ) : (
        commands.map((command, index) => (
          <button
            key={command.id}
            type="button"
            className={`${styles.item} ${index === safeIndex ? styles.active : ""}`}
            role="option"
            aria-selected={index === safeIndex}
            onMouseEnter={() => setActiveIndex(index)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(command)}
          >
            <span className={styles.icon}>{command.icon}</span>
            <span className={styles.text}>
              <span className={styles.label}>{command.label}</span>
              <span className={styles.description}>{command.description}</span>
            </span>
          </button>
        ))
      )}
    </div>,
    document.body
  )
}
