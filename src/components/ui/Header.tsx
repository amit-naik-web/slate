import styles from "./Header.module.css"

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.breadcrumb}>
        <span>Untitled</span>
      </div>
      <div className={styles.status}>
        <span className={styles.saved}>Saved</span>
      </div>
    </header>
  )
}