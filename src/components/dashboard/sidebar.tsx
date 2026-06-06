"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, FolderKanban, Box, Bot,
  Database, GitPullRequest, ShieldCheck, BarChart3, Settings, X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard",     href: "/dashboard",               icon: LayoutDashboard },
  { label: "New Task",      href: "/dashboard/projects",       icon: FolderKanban },
  { label: "Tasks",         href: "/dashboard/tasks",          icon: Box },
  { label: "Agents",        href: "/dashboard/agents",         icon: Bot },
  { label: "Repositories",  href: "/dashboard/repositories",   icon: Database },
  { label: "Pull Requests", href: "/dashboard/pull-requests",  icon: GitPullRequest },
  { label: "Providers",     href: "/dashboard/providers",      icon: ShieldCheck },
  { label: "Usage",         href: "/dashboard/usage",          icon: BarChart3 },
  { label: "Settings",      href: "/dashboard/settings",       icon: Settings },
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
        width: 220,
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
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 15,
            color: "var(--ink)",
            textDecoration: "none",
            letterSpacing: "-0.01em",
          }}
        >
          RepoForge AI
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
      <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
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
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "7px 12px",
                borderRadius: 9999,
                marginBottom: 2,
                fontSize: 14,
                fontWeight: isActive ? 500 : 400,
                color: isActive ? "var(--ink)" : "var(--body-color)",
                background: isActive ? "var(--surface-soft)" : "transparent",
                textDecoration: "none",
                transition: "background 0.1s, color 0.1s",
              }}
            >
              <item.icon
                style={{
                  width: 15,
                  height: 15,
                  flexShrink: 0,
                  color: isActive ? "var(--ink)" : "var(--mute)",
                }}
              />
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
        <p style={{ fontSize: 11, color: "var(--mute)", margin: 0 }}>RepoForge AI · v0.1</p>
      </div>
    </aside>
  );
}
