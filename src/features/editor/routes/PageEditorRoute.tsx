import { lazy, Suspense } from "react"
import { Navigate, useParams } from "react-router-dom"
import { PageSettingsProvider } from "@/features/editor/contexts/PageSettingsProvider"

const PageEditor = lazy(() => import("@/features/editor/components/PageEditor"))

export default function PageEditorRoute() {
  const { pageId } = useParams<{ pageId: string }>()

  if (!pageId) {
    return <Navigate to="/page/home" replace />
  }

  return (
    <PageSettingsProvider pageId={pageId}>
      <Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
        <PageEditor />
      </Suspense>
    </PageSettingsProvider>
  )
}
