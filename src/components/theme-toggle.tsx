"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      style={{
        width: 36, height: 36, borderRadius: 9999,
        border: "1px solid var(--hairline)",
        background: "var(--canvas)",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", color: "var(--body)",
        transition: "border-color 0.15s, color 0.15s",
      }}
      className="hover:border-[--hairline-strong] hover:text-[--ink]"
      title="Toggle theme"
    >
      <Sun  style={{ width: 15, height: 15 }} className="dark:hidden" />
      <Moon style={{ width: 15, height: 15 }} className="hidden dark:block" />
    </button>
  );
}
