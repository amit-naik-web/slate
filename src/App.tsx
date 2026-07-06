import { Outlet } from "react-router-dom"
import { ThemeProvider } from "@/features/theme/ThemeProvider"
import Sidebar from "@/features/sidebar/components/Sidebar"

export default function App() {
  return (
    <ThemeProvider>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        <Sidebar />
        <main style={{
          flex: 1,
          overflow: "hidden",
          background: "var(--color-bg)",
          display: "flex",
          flexDirection: "column"
        }}>
          <Outlet /> {/* Header now lives inside each route */}
        </main>
      </div>
    </ThemeProvider>
  )
}