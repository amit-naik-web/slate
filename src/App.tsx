// src/App.tsx
import { Outlet } from "react-router-dom"

export default function App() {
  return (
    <div id="app">
      <Outlet />
    </div>
  )
}