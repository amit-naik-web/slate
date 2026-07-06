/* eslint-disable react-refresh/only-export-components */
import { createBrowserRouter, Navigate } from "react-router-dom"
import { lazy, Suspense } from "react"
import App from "@/App"
import PageEditorRoute from "@/features/editor/routes/PageEditorRoute"

const AuthPage = lazy(() => import("@/features/auth/components/AuthPage"))
const NotFound = lazy(() => import("@/components/ui/NotFound"))

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/page/home" replace /> },
      { path: "page/:pageId", element: <PageEditorRoute /> },
    ],
  },
  {
    path: "/auth",
    element: (
      <Suspense fallback={<div>Loading…</div>}>
        <AuthPage />
      </Suspense>
    ),
  },
  {
    path: "*",
    element: (
      <Suspense fallback={<div>Loading…</div>}>
        <NotFound />
      </Suspense>
    ),
  },
])
