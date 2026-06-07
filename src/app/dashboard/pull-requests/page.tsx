import { createClient } from "@/lib/supabase/server";
import { GitPullRequest, ExternalLink, GitMerge, XCircle } from "lucide-react";

export default async function PullRequestsPage() {
  const supabase = await createClient();
  const { data: prs } = await supabase
    .from("pull_requests")
    .select("*, repositories(full_name), tasks(title)")
    .order("created_at", { ascending: false });

  const STATUS_PILL: Record<string, string> = {
    open: "pill-green",
    merged: "pill-blue",
    closed: "pill-red",
  };

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div>
        <h1 className="page-heading" style={{ letterSpacing: "-0.02em" }}>Pull Requests</h1>
        <p className="page-subheading">Track Pull Requests created by RepoForge agent swarms.</p>
      </div>

      {!prs?.length ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <GitPullRequest style={{ width: 20, height: 20, color: "var(--mute)" }} />
          </div>
          <p className="empty-title">No pull requests yet</p>
          <p className="empty-desc">Create a development task and let the agent swarm open a pull request on your repository.</p>
        </div>
      ) : (
        <div className="list-card animate-fade-up" style={{ borderRadius: 12 }}>
          <div className="list-card-header" style={{ padding: "14px 18px", borderBottom: "1px solid var(--hairline)" }}>
            <p className="list-card-title" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em" }}>All Pull Requests</p>
            <span style={{ fontSize: 11, color: "var(--mute)", fontWeight: 500 }}>{prs.length} total</span>
          </div>
          {prs.map((pr: any) => (
            <div
              key={pr.id}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "16px 18px",
                borderBottom: "1px solid var(--hairline)",
              }}
              className="list-row task-row"
            >
              {/* Icon */}
              <div style={{ marginTop: 2, flexShrink: 0 }}>
                {pr.status === "merged" ? (
                  <div style={{
                    width: 24, height: 24, borderRadius: 6,
                    background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}>
                    <GitMerge style={{ width: 12, height: 12, color: "#8b5cf6" }} />
                  </div>
                ) : pr.status === "closed" ? (
                  <div style={{
                    width: 24, height: 24, borderRadius: 6,
                    background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}>
                    <XCircle style={{ width: 12, height: 12, color: "#ef4444" }} />
                  </div>
                ) : (
                  <div style={{
                    width: 24, height: 24, borderRadius: 6,
                    background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.15)",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}>
                    <GitPullRequest style={{ width: 12, height: 12, color: "#22c55e" }} />
                  </div>
                )}
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)", margin: 0 }}>
                  {pr.title}
                </p>
                <p style={{ fontSize: 11, color: "var(--mute)", margin: "4px 0 0", fontWeight: 500 }}>
                  {(pr.repositories as any)?.full_name}
                  {pr.github_pr_number && ` · #${pr.github_pr_number}`}
                  {pr.created_at && ` · ${formatDate(pr.created_at)}`}
                </p>
                {pr.summary && (
                  <p style={{
                    fontSize: 12,
                    color: "var(--body-color)",
                    margin: "8px 0 0",
                    lineHeight: 1.5,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}>
                    {pr.summary}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                <span className={`pill ${STATUS_PILL[pr.status] ?? ""}`} style={{ fontSize: 10.5, fontWeight: 600 }}>
                  {pr.status}
                </span>
                {pr.pr_url && (
                  <a href={pr.pr_url} target="_blank" rel="noopener noreferrer">
                    <button className="icon-btn" title="Open on GitHub">
                      <ExternalLink style={{ width: 12, height: 12 }} />
                    </button>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
