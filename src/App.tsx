import { Outlet } from "react-router-dom"
import { ThemeProvider } from "@/features/theme/ThemeProvider"
import Sidebar from "@/features/sidebar/components/Sidebar"
import Header from "@/components/ui/Header"

export default function App() {
  return (
    <ThemeProvider>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        <Sidebar />
        <div style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "var(--color-bg)"
        }}>
          <Header />
          <main style={{ flex: 1, overflow: "auto" }}>
            <Outlet />
          </main>
        </div>
      </div>
    </ThemeProvider>
  )
}