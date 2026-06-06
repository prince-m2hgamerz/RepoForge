"use client";

import { useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Menu, X } from "lucide-react";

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
        <div className="dash-topbar">
          {/* Mobile hamburger */}
          <button
            className="dash-hamburger"
            onClick={() => setMobileOpen(true)}
          >
            <Menu style={{ width: 18, height: 18 }} />
          </button>
          <span className="dash-topbar-logo">RepoForge AI</span>
          <div style={{ marginLeft: "auto" }}>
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
