import { createBrowserRouter, Navigate } from "react-router-dom"
import App from "@/App"

// lazy loaded — each route is a separate bundle chunk
const AuthPage    = lazy(() => import("@/features/auth/components/AuthPage"))
const PageEditor  = lazy(() => import("@/features/editor/components/PageEditor"))
const NotFound    = lazy(() => import("@/components/ui/NotFound"))

import { lazy, Suspense } from "react"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/page/home" replace /> },
      { path: "page/:pageId", element: (
          <Suspense fallback={<div>Loading...</div>}>
            <PageEditor />
          </Suspense>
        )
      },
    ],
  },
  { path: "/auth", element: <AuthPage /> },
  { path: "*", element: <NotFound /> },
])