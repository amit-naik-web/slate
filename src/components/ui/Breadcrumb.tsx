import { useMemo } from "react"
import { Link } from "react-router-dom"
import { useAppStore } from "@/store"
import { getPageBreadcrumbs } from "@/lib/pageTree"
import styles from "./Breadcrumb.module.css"

interface BreadcrumbProps {
  pageId: string
}

export default function Breadcrumb({ pageId }: BreadcrumbProps) {
  const pages = useAppStore((s) => s.pages)

  const crumbs = useMemo(
    () => getPageBreadcrumbs(pageId, pages),
    [pageId, pages]
  )

  if (crumbs.length === 0) return null

  return (
    <nav className={styles.breadcrumb} aria-label="Breadcrumb">
      <ol className={styles.list}>
        {crumbs.map((page, index) => {
          const isLast = index === crumbs.length - 1

          return (
            <li key={page.id} className={styles.item}>
              {index > 0 && (
                <span className={styles.separator} aria-hidden="true">
                  /
                </span>
              )}
              {isLast ? (
                <span
                  className={`${styles.link} ${styles.current}`}
                  aria-current="page"
                >
                  <span className={styles.icon}>{page.icon ?? "📄"}</span>
                  <span className={styles.label}>{page.title}</span>
                </span>
              ) : (
                <Link to={`/page/${page.id}`} className={styles.link}>
                  <span className={styles.icon}>{page.icon ?? "📄"}</span>
                  <span className={styles.label}>{page.title}</span>
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
