import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useTheme } from "@/features/theme/useTheme";
import styles from "./Sidebar.module.css";
export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const { theme, toggleTheme } = useTheme();
    return (_jsxs("aside", { className: styles.sidebar, style: { width: collapsed ? 0 : "var(--sidebar-width)" }, children: [_jsxs("div", { className: styles.top, children: [_jsx("span", { className: styles.logo, children: "Slate" }), _jsxs("div", { className: styles.actions, children: [_jsx("button", { className: styles.iconBtn, onClick: toggleTheme, "aria-label": "Toggle theme", children: theme === "dark" ? "☀" : "☾" }), _jsx("button", { className: styles.iconBtn, onClick: () => setCollapsed((c) => !c), "aria-label": "Toggle sidebar", children: "\u2630" })] })] }), _jsx("nav", { className: styles.nav, children: _jsx("p", { className: styles.placeholder, children: "Pages \u2014 coming Phase 3" }) })] }));
}
