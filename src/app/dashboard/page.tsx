import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight, GitPullRequest, Clock, CheckCircle,
  GitBranch, Github, Plus, Zap, RefreshCw, Sparkles,
  TrendingUp,
} from "lucide-react";
import CheckInstallButton from "@/components/dashboard/check-install-button";

const STATUS_DOT: Record<string, string> = {
  idle: "#a3a3a3", queued: "#a3a3a3", running: "#3b82f6",
  planning: "#7c3aed", coding: "#eab308", testing: "#f97316",
  creating_pr: "#8b5cf6", waiting_approval: "#f59e0b",
  completed: "#22c55e", failed: "#ef4444",
};

const STATUS_LABEL: Record<string, string> = {
  idle: "Idle", queued: "Queued", running: "Running",
  planning: "Planning", coding: "Coding", testing: "Testing",
  creating_pr: "Creating PR", waiting_approval: "Awaiting Approval",
  completed: "Completed", failed: "Failed",
};

const STATUS_PILL: Record<string, { color: string; bg: string; border: string }> = {
  completed:        { color: "#16a34a", bg: "rgba(34,197,94,0.08)",  border: "rgba(34,197,94,0.2)" },
  failed:           { color: "#dc2626", bg: "rgba(239,68,68,0.08)",  border: "rgba(239,68,68,0.2)" },
  running:          { color: "#2563eb", bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.2)" },
  planning:         { color: "#7c3aed", bg: "rgba(124,58,237,0.08)", border: "rgba(124,58,237,0.2)" },
  coding:           { color: "#d97706", bg: "rgba(234,179,8,0.08)",  border: "rgba(234,179,8,0.2)" },
  testing:          { color: "#ea580c", bg: "rgba(249,115,22,0.08)", border: "rgba(249,115,22,0.2)" },
  creating_pr:      { color: "#7c3aed", bg: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.2)" },
  waiting_approval: { color: "#d97706", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)" },
};

function RelativeTime({ date }: { date: string }) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (days > 0) return <>{days}d ago</>;
  if (hrs > 0) return <>{hrs}h ago</>;
  if (mins > 0) return <>{mins}m ago</>;
  return <>just now</>;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id, full_name, avatar_url, github_username")
    .eq("id", user!.id)
    .single();

  const workspaceId = profile?.workspace_id;

  if (!workspaceId) {
    redirect("/dashboard/repositories?error=no_workspace");
  }

  const [reposResult, tasksResult, prsResult, installsResult] = await Promise.all([
    workspaceId
      ? supabase.from("repositories").select("id").eq("workspace_id", workspaceId)
      : Promise.resolve({ data: [] }),
    workspaceId
      ? supabase
          .from("tasks")
          .select("id, title, status, created_at, repositories(full_name)")
          .eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false })
          .limit(8)
      : Promise.resolve({ data: [] }),
    workspaceId
      ? supabase.from("pull_requests").select("id").eq("status", "open").eq("workspace_id", workspaceId)
      : Promise.resolve({ data: [] }),
    workspaceId
      ? supabase
          .from("github_installations")
          .select("installation_id, account_login")
          .eq("workspace_id", workspaceId)
          .limit(1)
      : Promise.resolve({ data: [] }),
  ]);

  const repos = reposResult.data ?? [];
  const tasks = (tasksResult.data ?? []) as any[];
  const prs = prsResult.data ?? [];
  const installs = installsResult.data ?? [];
  const hasInstall = installs.length > 0;
  const hasRepos = repos.length > 0;

  const firstName =
    profile?.full_name?.split(" ")[0] ||
    profile?.github_username ||
    user?.user_metadata?.user_name ||
    null;

  const completedCount = tasks.filter((t) => t.status === "completed").length;

  const stats = [
    {
      label: "Repositories", value: repos.length,
      icon: GitBranch, href: "/dashboard/repositories",
      accent: "#7c3aed", gradient: "linear-gradient(135deg, rgba(124,58,237,0.06) 0%, rgba(124,58,237,0.01) 100%)",
    },
    {
      label: "Tasks", value: tasks.length,
      icon: Clock, href: "/dashboard/tasks",
      accent: "#0ea5e9", gradient: "linear-gradient(135deg, rgba(14,165,233,0.06) 0%, rgba(14,165,233,0.01) 100%)",
    },
    {
      label: "Open PRs", value: prs.length,
      icon: GitPullRequest, href: "/dashboard/pull-requests",
      accent: "#e11d48", gradient: "linear-gradient(135deg, rgba(225,29,72,0.06) 0%, rgba(225,29,72,0.01) 100%)",
    },
    {
      label: "Completed", value: completedCount,
      icon: CheckCircle, href: "/dashboard/tasks",
      accent: "#22c55e", gradient: "linear-gradient(135deg, rgba(34,197,94,0.06) 0%, rgba(34,197,94,0.01) 100%)",
    },
  ];

  const githubAppUrl = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "repoforge-ai"}/installations/new`;

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Greeting */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 className="page-heading" style={{ display: "flex", alignItems: "center", gap: 8, letterSpacing: "-0.02em" }}>
            {firstName ? `Welcome, ${firstName}` : "Dashboard"}
            {firstName && <span style={{ fontSize: "20px" }}>👋</span>}
          </h1>
          <p className="page-subheading">Here&apos;s an overview of your active workspace.</p>
        </div>
        <Link href="/dashboard/projects">
          <button
            className="btn btn-primary btn-glow"
            style={{
              height: 38,
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 8,
              display: "flex", alignItems: "center", gap: 6,
              padding: "0 16px",
            }}
          >
            <Sparkles style={{ width: 13, height: 13 }} />
            New Task
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} style={{ textDecoration: "none" }}>
            <div
              className="stat-card stat-card-hover"
              style={{
                borderRadius: 12, 
                padding: "20px",
                border: "1px solid var(--hairline)",
                position: "relative", 
                overflow: "hidden",
                background: "var(--canvas)"
              }}
            >
              {/* Gradient background */}
              <div aria-hidden style={{
                position: "absolute", inset: 0, background: s.gradient,
                pointerEvents: "none",
              }} />
              <div style={{ position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: `${s.accent}12`,
                    border: `1px solid ${s.accent}20`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <s.icon style={{ width: 14, height: 14, color: s.accent }} />
                  </div>
                  <TrendingUp style={{ width: 12, height: 12, color: "var(--mute)" }} />
                </div>
                <p style={{
                  fontSize: 28, fontWeight: 800, color: "var(--ink)",
                  lineHeight: 1, margin: "0 0 4px",
                  letterSpacing: "-0.03em",
                }}>
                  {s.value}
                </p>
                <p style={{ fontSize: 11.5, color: "var(--body-color)", margin: 0, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.02em" }}>
                  {s.label}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Onboarding banner — no GitHub App */}
      {!hasInstall && (
        <div 
          className="glass-card animate-fade-up"
          style={{
            border: "1px solid var(--hairline)",
            borderRadius: 14,
            padding: "22px 24px",
            position: "relative", overflow: "hidden",
          }}
        >
          {/* subtle radial bg */}
          <div aria-hidden style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at 90% 50%, rgba(124,58,237,0.03) 0%, transparent 60%)",
            pointerEvents: "none",
          }} />
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start", position: "relative" }}>
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              background: "#09090b",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}>
              <Github style={{ width: 18, height: 18, color: "#fff" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ink)", margin: "0 0 4px" }}>
                Connect your GitHub repositories
              </p>
              <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 16px", lineHeight: 1.55 }}>
                Install the RepoForge AI GitHub App to start automating tasks on your repositories.
                After installation you will be redirected back automatically.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <a href={githubAppUrl} target="_blank" rel="noopener noreferrer">
                  <button style={{
                    height: 34, padding: "0 14px", borderRadius: 8,
                    background: "var(--ink)", color: "var(--canvas)",
                    fontSize: 12.5, fontWeight: 600, border: "none", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 6,
                    transition: "opacity 0.15s",
                  }}>
                    <Github style={{ width: 13, height: 13 }} />
                    Install GitHub App
                  </button>
                </a>
                <CheckInstallButton />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CTA if installed but no repos */}
      {hasInstall && !hasRepos && (
        <div 
          className="glass-card animate-fade-up"
          style={{
            border: "1px solid rgba(124,58,237,0.15)",
            borderRadius: 14, padding: "22px 24px",
            position: "relative", overflow: "hidden",
          }}
        >
          <div aria-hidden style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at 90% 50%, rgba(124,58,237,0.03) 0%, transparent 60%)",
            pointerEvents: "none",
          }} />
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start", position: "relative" }}>
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.15)",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <GitBranch style={{ width: 18, height: 18, color: "#7c3aed" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ink)", margin: "0 0 4px" }}>
                Sync your repositories
              </p>
              <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 16px", lineHeight: 1.55 }}>
                GitHub App connected as <strong>{installs[0]?.account_login}</strong>. Go to Repositories to sync them.
              </p>
              <Link href="/dashboard/repositories">
                <button style={{
                  height: 34, padding: "0 14px", borderRadius: 8,
                  background: "#7c3aed", color: "#fff",
                  fontSize: 12.5, fontWeight: 600, border: "none", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 6,
                  boxShadow: "0 4px 12px rgba(124,58,237,0.2)",
                }}>
                  <GitBranch style={{ width: 13, height: 13 }} />
                  Go to Repositories
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Recent Tasks */}
      <div className="list-card" style={{ borderRadius: 12 }}>
        <div className="list-card-header" style={{ padding: "14px 18px", borderBottom: "1px solid var(--hairline)" }}>
          <p className="list-card-title" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em" }}>Recent Tasks</p>
          <Link href="/dashboard/tasks" style={{
            display: "flex", alignItems: "center", gap: 4,
            fontSize: 12, color: "var(--body-color)", textDecoration: "none",
            transition: "color 0.12s",
            fontWeight: 500
          }}
            className="hover:text-[--ink]"
          >
            View all <ArrowRight style={{ width: 12, height: 12 }} />
          </Link>
        </div>

        {!tasks.length ? (
          <div style={{ padding: "48px 24px", textAlign: "center" }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "var(--grad-brand)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 4px 14px rgba(124,58,237,0.25)",
            }}>
              <Zap style={{ width: 18, height: 18, color: "#fff" }} />
            </div>
            <p style={{ fontSize: 14.5, fontWeight: 600, color: "var(--ink)", margin: "0 0 6px" }}>
              No tasks created yet
            </p>
            <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 20px" }}>
              Launch your first RepoForge task to get started.
            </p>
            <Link href="/dashboard/projects">
              <button className="btn btn-primary btn-glow" style={{
                height: 34, padding: "0 16px", borderRadius: 8,
                fontSize: 12.5, fontWeight: 600,
                display: "inline-flex", alignItems: "center", gap: 5,
              }}>
                <Plus style={{ width: 13, height: 13 }} />
                Create task
              </button>
            </Link>
          </div>
        ) : (
          tasks.map((task: any) => {
            const dotColor = STATUS_DOT[task.status] ?? "#a3a3a3";
            const pillStyle = STATUS_PILL[task.status];
            const isActive = ["running", "planning", "coding", "testing"].includes(task.status);
            return (
              <Link key={task.id} href={`/dashboard/chat/${task.id}`}
                style={{ textDecoration: "none", display: "block" }}>
                <div
                  className="list-row task-row"
                  style={{ padding: "14px 18px", gap: 14 }}
                >
                  {/* Status dot */}
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: dotColor,
                      boxShadow: isActive ? `0 0 8px ${dotColor}` : "none",
                    }} />
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontSize: 13.5, fontWeight: 600, color: "var(--ink)",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      margin: 0,
                    }}>
                      {task.title}
                    </p>
                    {(task.repositories as any)?.full_name && (
                      <p style={{
                        fontSize: 11, color: "var(--mute)", margin: "4px 0 0",
                        display: "flex", alignItems: "center", gap: 4,
                      }}>
                        <Github style={{ width: 10, height: 10 }} />
                        {(task.repositories as any).full_name}
                      </p>
                    )}
                  </div>

                  {/* Right side */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
                    {pillStyle ? (
                      <span style={{
                        fontSize: 10, fontWeight: 600, whiteSpace: "nowrap",
                        padding: "2px 8px", borderRadius: 9999,
                        color: pillStyle.color,
                        background: pillStyle.bg,
                        border: `1px solid ${pillStyle.border}`,
                      }}>
                        {STATUS_LABEL[task.status] ?? task.status}
                      </span>
                    ) : (
                      <span className="pill" style={{ fontSize: 10 }}>
                        {STATUS_LABEL[task.status] ?? task.status}
                      </span>
                    )}
                    <span style={{ fontSize: 11, color: "var(--mute)", whiteSpace: "nowrap" }}>
                      <RelativeTime date={task.created_at} />
                    </span>
                    <ArrowRight style={{ width: 13, height: 13, color: "var(--mute)" }} />
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
