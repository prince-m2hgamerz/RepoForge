import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  ArrowRight, GitPullRequest, Clock, CheckCircle,
  GitBranch, Github, Plus, Zap,
} from "lucide-react";

const STATUS_DOT: Record<string, string> = {
  idle: "#a3a3a3", queued: "#a3a3a3", running: "#3b82f6",
  planning: "#3b82f6", coding: "#eab308", testing: "#f97316",
  creating_pr: "#8b5cf6", waiting_approval: "#f59e0b",
  completed: "#22c55e", failed: "#ef4444",
};

const STATUS_LABEL: Record<string, string> = {
  idle: "Idle", queued: "Queued", running: "Running",
  planning: "Planning", coding: "Coding", testing: "Testing",
  creating_pr: "Creating PR", waiting_approval: "Awaiting Approval",
  completed: "Completed", failed: "Failed",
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
          .select("installation_id")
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
    { label: "Repositories", value: repos.length, icon: GitBranch, href: "/dashboard/repositories", accent: "#6366f1" },
    { label: "Tasks",        value: tasks.length, icon: Clock,      href: "/dashboard/tasks",        accent: "#0ea5e9" },
    { label: "Open PRs",     value: prs.length,   icon: GitPullRequest, href: "/dashboard/pull-requests", accent: "#8b5cf6" },
    { label: "Completed",    value: completedCount, icon: CheckCircle, href: "/dashboard/tasks",     accent: "#22c55e" },
  ];

  const githubAppUrl = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "repoforge-ai"}/installations/new`;

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* Greeting */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="page-heading">
            {firstName ? `Welcome back, ${firstName} 👋` : "Dashboard"}
          </h1>
          <p className="page-subheading">Here's an overview of your workspace.</p>
        </div>
        <Link href="/dashboard/projects">
          <button className="btn btn-primary" style={{ height: 36, fontSize: 13 }}>
            <Zap style={{ width: 13, height: 13 }} />
            New Task
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} style={{ textDecoration: "none" }}>
            <div className="stat-card stat-card-hover">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: `${s.accent}18`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <s.icon style={{ width: 15, height: 15, color: s.accent }} />
                </div>
                <ArrowRight style={{ width: 13, height: 13, color: "var(--mute)" }} />
              </div>
              <p style={{ fontSize: 28, fontWeight: 700, color: "var(--ink)", lineHeight: 1, margin: "0 0 5px" }}>
                {s.value}
              </p>
              <p style={{ fontSize: 12, color: "var(--body-color)", margin: 0 }}>{s.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Onboarding banner — no GitHub App */}
      {!hasInstall && (
        <div className="onboarding-banner">
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "#09090b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Github style={{ width: 20, height: 20, color: "#fff" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: "0 0 4px" }}>
                Connect your GitHub repositories
              </p>
              <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 14px", lineHeight: 1.5 }}>
                Install the RepoForge AI GitHub App to start automating tasks on your repositories.
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <a href={githubAppUrl} target="_blank" rel="noopener noreferrer">
                  <button className="btn btn-primary" style={{ height: 34, fontSize: 13 }}>
                    <Github style={{ width: 13, height: 13 }} /> Install GitHub App
                  </button>
                </a>
                <Link href="/dashboard/repositories">
                  <button className="btn btn-secondary" style={{ height: 34, fontSize: 13 }}>
                    Learn more
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CTA if installed but no repos */}
      {hasInstall && !hasRepos && (
        <div className="onboarding-banner">
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "#6366f118",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <GitBranch style={{ width: 20, height: 20, color: "#6366f1" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: "0 0 4px" }}>
                Sync your repositories
              </p>
              <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 14px", lineHeight: 1.5 }}>
                Your GitHub App is connected. Go to Repositories and click &ldquo;Sync Repositories&rdquo; to import them.
              </p>
              <Link href="/dashboard/repositories">
                <button className="btn btn-primary" style={{ height: 34, fontSize: 13 }}>
                  <GitBranch style={{ width: 13, height: 13 }} /> Go to Repositories
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Recent Tasks */}
      <div className="list-card">
        <div className="list-card-header">
          <p className="list-card-title">Recent Tasks</p>
          <Link href="/dashboard/tasks" className="nav-link" style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
            View all <ArrowRight style={{ width: 12, height: 12 }} />
          </Link>
        </div>

        {!tasks.length ? (
          <div style={{ padding: "40px 24px", textAlign: "center" }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "var(--surface-soft)",
                border: "1px solid var(--hairline)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <Zap style={{ width: 18, height: 18, color: "var(--mute)" }} />
            </div>
            <p style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)", margin: "0 0 6px" }}>No tasks yet</p>
            <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 16px" }}>
              Create your first AI task to get started.
            </p>
            <Link href="/dashboard/projects">
              <button className="btn btn-primary" style={{ fontSize: 13, height: 34 }}>
                <Plus style={{ width: 13, height: 13 }} /> Create task
              </button>
            </Link>
          </div>
        ) : (
          tasks.map((task: any) => (
            <Link key={task.id} href={`/dashboard/chat/${task.id}`} className="list-row">
              <span
                className="status-dot"
                style={{ background: STATUS_DOT[task.status] ?? "#a3a3a3" }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--ink)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    margin: 0,
                  }}
                >
                  {task.title}
                </p>
                {(task.repositories as any)?.full_name && (
                  <p style={{ fontSize: 11, color: "var(--mute)", margin: "2px 0 0" }}>
                    {(task.repositories as any).full_name}
                  </p>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <span
                  className={`pill ${task.status === "completed" ? "pill-green" : task.status === "failed" ? "pill-red" : task.status === "running" || task.status === "coding" ? "pill-blue" : ""}`}
                  style={{ fontSize: 10 }}
                >
                  {STATUS_LABEL[task.status] ?? task.status}
                </span>
                <span style={{ fontSize: 11, color: "var(--mute)", whiteSpace: "nowrap" }}>
                  <RelativeTime date={task.created_at} />
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
