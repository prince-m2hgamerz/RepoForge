import { createClient } from "@/lib/supabase/server";
import { Github, Lock, Globe, Plus, RefreshCw, AlertTriangle } from "lucide-react";
import Link from "next/link";
import SyncReposButton from "@/components/projects/sync-repos-button";

function IndexStatus({ status }: { status: string }) {
  if (status === "completed") return <span className="pill pill-green">✓ Indexed</span>;
  if (status === "indexing")  return <span className="pill pill-blue"><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>↻</span> Indexing</span>;
  if (status === "failed")    return <span className="pill pill-red">Failed</span>;
  return <span className="pill">Pending</span>;
}

export default async function RepositoriesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get workspace_id for the logged-in user
  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id")
    .eq("id", user!.id)
    .single();

  const workspaceId = profile?.workspace_id;

  const [reposResult, installsResult] = await Promise.all([
    workspaceId
      ? supabase
          .from("repositories")
          .select("*")
          .eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    workspaceId
      ? supabase
          .from("github_installations")
          .select("id, installation_id, account_login, account_type")
          .eq("workspace_id", workspaceId)
          .limit(5)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const repos = reposResult.data ?? [];
  const installs = installsResult.data ?? [];
  const hasInstall = installs.length > 0;

  const githubAppUrl = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "repoforge-ai"}/installations/new`;

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* Header */}
      <div className="repos-header">
        <div>
          <h1 className="page-heading">Repositories</h1>
          <p className="page-subheading">
            {repos.length > 0
              ? `${repos.length} repositor${repos.length === 1 ? "y" : "ies"} connected to your workspace.`
              : "Connect your GitHub repositories to get started."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {hasInstall && (
            <SyncReposButton installationId={installs[0].installation_id} />
          )}
          <a href={githubAppUrl} target="_blank" rel="noopener noreferrer">
            <button className="btn btn-secondary" style={{ height: 36, fontSize: 13 }}>
              <Plus style={{ width: 13, height: 13 }} />
              {hasInstall ? "Add More Repos" : "Install GitHub App"}
            </button>
          </a>
        </div>
      </div>

      {/* Installation banner — no GitHub App installed */}
      {!hasInstall && (
        <div className="install-banner">
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div className="install-banner-icon">
              <AlertTriangle style={{ width: 18, height: 18, color: "#d97706" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: "0 0 4px" }}>
                GitHub App not installed
              </p>
              <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 14px", lineHeight: 1.5 }}>
                Install the RepoForge AI GitHub App to grant access to your repositories. After installation, they will sync automatically.
              </p>
              <a href={githubAppUrl} target="_blank" rel="noopener noreferrer">
                <button className="btn btn-primary" style={{ fontSize: 13, height: 34 }}>
                  <Github style={{ width: 13, height: 13 }} />
                  Install GitHub App
                </button>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Installations info */}
      {hasInstall && (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {installs.map((inst) => (
            <div key={inst.id} className="install-chip">
              <Github style={{ width: 13, height: 13, color: "var(--mute)" }} />
              <span style={{ fontSize: 12, color: "var(--body-color)" }}>
                {inst.account_login || "GitHub App"}
                <span style={{ color: "var(--mute)", marginLeft: 4 }}>({inst.account_type})</span>
              </span>
              <span className="pill pill-green" style={{ fontSize: 10, padding: "1px 8px" }}>Connected</span>
            </div>
          ))}
        </div>
      )}

      {/* Repo list or empty state */}
      {!repos.length ? (
        hasInstall ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <RefreshCw style={{ width: 18, height: 18, color: "var(--mute)" }} />
            </div>
            <p className="empty-title">No repositories synced yet</p>
            <p className="empty-desc">
              Your GitHub App is connected. Click &ldquo;Sync Repositories&rdquo; to import your repos.
            </p>
            <SyncReposButton installationId={installs[0].installation_id} />
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Github style={{ width: 20, height: 20, color: "var(--mute)" }} />
            </div>
            <p className="empty-title">No repositories connected</p>
            <p className="empty-desc">
              Install the GitHub App and sync your repositories to get started.
            </p>
            <a href={githubAppUrl} target="_blank" rel="noopener noreferrer">
              <button className="btn btn-primary" style={{ fontSize: 13, height: 34 }}>
                <Github style={{ width: 13, height: 13 }} /> Install GitHub App
              </button>
            </a>
          </div>
        )
      ) : (
        <div className="list-card">
          <div className="list-card-header">
            <p className="list-card-title">All Repositories</p>
            <span style={{ fontSize: 12, color: "var(--mute)", fontVariantNumeric: "tabular-nums" }}>
              {repos.length} total
            </span>
          </div>
          {repos.map((repo, i) => (
            <div
              key={repo.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 18px",
                borderBottom: i < repos.length - 1 ? "1px solid var(--hairline)" : "none",
                flexWrap: "wrap",
                transition: "background 0.1s",
              }}
              className="repo-row"
            >
              <div className="icon-box" style={{ flexShrink: 0 }}>
                <Github style={{ width: 15, height: 15, color: "var(--ink)" }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)" }}>
                    {repo.full_name}
                  </span>
                  {repo.is_private
                    ? <span className="pill" style={{ fontSize: 10, padding: "1px 7px" }}><Lock style={{ width: 9, height: 9 }} /> Private</span>
                    : <span className="pill" style={{ fontSize: 10, padding: "1px 7px" }}><Globe style={{ width: 9, height: 9 }} /> Public</span>
                  }
                </div>
                <p style={{ fontSize: 12, color: "var(--mute)", margin: "3px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  <span style={{ color: "var(--body-color)" }}>{repo.default_branch}</span>
                  {repo.description ? <span style={{ color: "var(--mute)" }}> · {repo.description}</span> : null}
                </p>
              </div>
              <IndexStatus status={repo.indexing_status} />
              <Link href={`/dashboard/projects`}>
                <button className="btn btn-secondary" style={{ height: 30, fontSize: 12, padding: "0 14px" }}>
                  Use →
                </button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
