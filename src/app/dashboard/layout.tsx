"use client";

import { useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Menu } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="dash-shell">
      {/* Desktop sidebar */}
      <Sidebar className="dash-sidebar" onClose={() => setMobileOpen(false)} />

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <>
          <div
            className="dash-overlay"
            onClick={() => setMobileOpen(false)}
          />
          <div className="dash-mobile-sidebar">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </div>
        </>
      )}

      {/* Main */}
      <div className="dash-main">
        {/* Topbar */}
        <div className="dash-topbar" style={{ position: "sticky", top: 0, zIndex: 40 }}>
          {/* Mobile hamburger */}
          <button
            className="dash-hamburger"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu style={{ width: 17, height: 17 }} />
          </button>

          {/* Mobile logo */}
          <span className="dash-topbar-logo" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className="logo-mark" style={{ width: 22, height: 22, borderRadius: 6 }}>
              <svg viewBox="0 0 14 14" fill="none" style={{ width: 10, height: 10 }}>
                <path d="M7 1L12.196 4V10L7 13L1.804 10V4L7 1Z" fill="white" />
              </svg>
            </div>
            RepoForge AI
          </span>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Right actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ThemeToggle />
          </div>
        </div>

        {/* Content */}
        <main className="dash-content">
          {children}
        </main>
      </div>
    </div>
  );
}
