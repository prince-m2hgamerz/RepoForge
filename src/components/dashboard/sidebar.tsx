"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, FolderKanban, Box, Bot,
  Database, GitPullRequest, ShieldCheck, BarChart3, Settings, X,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard",     href: "/dashboard",               icon: LayoutDashboard, accent: "#7c3aed" },
  { label: "New Task",      href: "/dashboard/projects",       icon: FolderKanban,    accent: "#2563eb" },
  { label: "Tasks",         href: "/dashboard/tasks",          icon: Box,             accent: "#0ea5e9" },
  { label: "Agents",        href: "/dashboard/agents",         icon: Bot,             accent: "#8b5cf6" },
  { label: "Repositories",  href: "/dashboard/repositories",   icon: Database,        accent: "#059669" },
  { label: "Pull Requests", href: "/dashboard/pull-requests",  icon: GitPullRequest,  accent: "#e11d48" },
  { label: "Providers",     href: "/dashboard/providers",      icon: ShieldCheck,     accent: "#d97706" },
  { label: "Usage",         href: "/dashboard/usage",          icon: BarChart3,       accent: "#06b6d4" },
  { label: "Settings",      href: "/dashboard/settings",       icon: Settings,        accent: "#71717a" },
];

interface SidebarProps {
  className?: string;
  onClose?: () => void;
}

export function Sidebar({ className, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn("flex flex-col shrink-0", className)}
      style={{
        width: 224,
        height: "100%",
        background: "var(--canvas)",
        borderRight: "1px solid var(--hairline)",
      }}
    >
      {/* Logo row */}
      <div
        style={{
          padding: "0 16px",
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid var(--hairline)",
          flexShrink: 0,
        }}
      >
        <Link
          href="/dashboard"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            textDecoration: "none",
          }}
        >
          {/* Gradient logo mark */}
          <div className="logo-mark">
            <Sparkles style={{ width: 14, height: 14, color: "#fff" }} />
          </div>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 14,
              color: "var(--ink)",
              letterSpacing: "-0.01em",
            }}
          >
            RepoForge AI
          </span>
        </Link>
        {/* Close button — only visible on mobile overlay */}
        {onClose && (
          <button
            onClick={onClose}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "1px solid var(--hairline)",
              background: "var(--canvas)",
              cursor: "pointer",
              color: "var(--mute)",
              flexShrink: 0,
            }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "10px 8px", overflowY: "auto" }}>
        {NAV.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href)) ||
            (item.href === "/dashboard/projects" && pathname.startsWith("/dashboard/chat"));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn("sidebar-nav-item", isActive && "active")}
              style={{
                color: isActive ? "var(--ink)" : "var(--body-color)",
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  background: isActive ? `${item.accent}18` : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  transition: "background 0.15s",
                }}
              >
                <item.icon
                  style={{
                    width: 14,
                    height: 14,
                    color: isActive ? item.accent : "var(--mute)",
                    transition: "color 0.15s",
                  }}
                />
              </div>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: "12px 16px",
          borderTop: "1px solid var(--hairline)",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#22c55e",
              boxShadow: "0 0 6px rgba(34,197,94,0.6)",
              flexShrink: 0,
            }}
          />
          <p style={{ fontSize: 11, color: "var(--mute)", margin: 0 }}>
            RepoForge AI · v0.1
          </p>
        </div>
      </div>
    </aside>
  );
}
