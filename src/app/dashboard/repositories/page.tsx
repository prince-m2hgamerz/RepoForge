import { createClient } from "@/lib/supabase/server";
import {
  Github, Lock, Globe, Plus, RefreshCw,
  CheckCircle2, AlertTriangle, Sparkles, GitBranch, ExternalLink,
} from "lucide-react";
import Link from "next/link";
import SyncReposButton from "@/components/projects/sync-repos-button";
import ManualConnectForm from "@/components/projects/manual-connect-form";
import ProvisionAccountButton from "@/components/projects/provision-account-button";

function IndexStatus({ status }: { status: string }) {
  if (status === "completed") return (
    <span style={{
      fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 9999,
      background: "rgba(34,197,94,0.06)", color: "#4ade80",
      border: "1px solid rgba(34,197,94,0.2)", display: "inline-flex", alignItems: "center", gap: 4,
    }}>
      <CheckCircle2 style={{ width: 10, height: 10 }} /> Indexed
    </span>
  );
  if (status === "indexing") return (
    <span style={{
      fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 9999,
      background: "rgba(96,165,250,0.06)", color: "#60a5fa",
      border: "1px solid rgba(96,165,250,0.2)", display: "inline-flex", alignItems: "center", gap: 4,
    }}>
      <span style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>↻</span> Indexing
    </span>
  );
  if (status === "failed") return (
    <span style={{
      fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 9999,
      background: "rgba(248,113,113,0.06)", color: "#f87171",
      border: "1px solid rgba(248,113,113,0.2)",
    }}>Failed</span>
  );
  return (
    <span style={{
      fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 9999,
      background: "var(--surface-soft)", color: "var(--mute)",
      border: "1px solid var(--hairline)",
    }}>Pending</span>
  );
}

export default async function RepositoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ installed?: string; error?: string; msg?: string }>;
}) {
  const params    = await searchParams;
  const supabase  = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles").select("workspace_id").eq("id", user!.id).single();
  const workspaceId = profile?.workspace_id;

  const [reposResult, installsResult] = await Promise.all([
    workspaceId
      ? supabase.from("repositories").select("*").eq("workspace_id", workspaceId).order("full_name", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    workspaceId
      ? supabase.from("github_installations").select("id, installation_id, account_login, account_type").eq("workspace_id", workspaceId).limit(5)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const repos      = reposResult.data   ?? [];
  const installs   = installsResult.data ?? [];
  const hasInstall = installs.length > 0;
  const githubAppUrl = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "repoforge-ai"}/installations/new`;

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <div>
          <h1 className="page-heading" style={{ letterSpacing: "-0.02em" }}>Repositories</h1>
          <p className="page-subheading">
            {repos.length > 0
              ? `${repos.length} repositor${repos.length === 1 ? "y" : "ies"} indexed on your account`
              : "Manage and sync repositories linked to RepoForge AI."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {hasInstall && <SyncReposButton installationId={installs[0].installation_id} />}
          <a href={githubAppUrl} target="_blank" rel="noopener noreferrer">
            <button style={{
              height: 38, padding: "0 16px", borderRadius: 8,
              background: "var(--ink)", color: "var(--canvas)",
              fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 7,
              boxShadow: "var(--shadow-xs)", transition: "opacity 0.15s",
            }}>
              <Github style={{ width: 14, height: 14 }} />
              {hasInstall ? "Manage Repos" : "Install GitHub App"}
              <ExternalLink style={{ width: 11, height: 11, opacity: 0.6 }} />
            </button>
          </a>
        </div>
      </div>

      {/* Success banner */}
      {params.installed === "true" && (
        <div 
          className="animate-fade-up"
          style={{
            display: "flex", alignItems: "center", gap: 10,
            background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.2)",
            borderRadius: 12, padding: "12px 16px",
          }}
        >
          <CheckCircle2 style={{ width: 15, height: 15, color: "#4ade80", flexShrink: 0 }} />
          <p style={{ fontSize: 13, color: "#4ade80", margin: 0, fontWeight: 600 }}>
            GitHub App connected successfully! Synced your repository database metadata.
          </p>
        </div>
      )}

      {/* no_workspace error */}
      {params.error === "no_workspace" && (
        <div 
          className="glass-card animate-fade-up"
          style={{
            border: "1px solid rgba(251,191,36,0.25)",
            borderRadius: 12, padding: "20px",
            display: "flex", gap: 14, alignItems: "flex-start",
          }}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: "rgba(251,191,36,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <AlertTriangle style={{ width: 16, height: 16, color: "#fbbf24" }} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ink)", margin: "0 0 4px" }}>Account setup incomplete</p>
            <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 14px", lineHeight: 1.55 }}>
              Your account is missing a workspace profile. Click below to repair your account automatically.
            </p>
            <ProvisionAccountButton />
          </div>
        </div>
      )}

      {/* Generic error */}
      {params.error && params.error !== "no_workspace" && (
        <div 
          className="animate-fade-up"
          style={{
            background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 12, padding: "12px 16px",
          }}
        >
          <p style={{ fontSize: 13, color: "#f87171", margin: 0, fontWeight: 500 }}>
            <strong>Error: </strong>{params.error}
            {params.msg && ` — ${decodeURIComponent(params.msg)}`}
          </p>
        </div>
      )}

      {/* Installation chips */}
      {hasInstall && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {installs.map(inst => (
            <div 
              key={inst.id} 
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "6px 12px", borderRadius: 9999,
                background: "var(--surface-soft)", border: "1px solid var(--hairline)",
              }}
            >
              <div style={{
                width: 20, height: 20, borderRadius: "50%",
                background: "#09090b",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Github style={{ width: 11, height: 11, color: "#fff" }} />
              </div>
              <span style={{ fontSize: 12.5, color: "var(--ink)", fontWeight: 600 }}>
                {inst.account_login || `#${inst.installation_id}`}
              </span>
              <span style={{ fontSize: 11, color: "var(--mute)" }}>({inst.account_type})</span>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 9999,
                background: "rgba(34,197,94,0.06)", color: "#22c55e",
                border: "1px solid rgba(34,197,94,0.15)",
              }}>✓ Synced</span>
            </div>
          ))}
        </div>
      )}

      {/* No installation CTA */}
      {!hasInstall && (
        <div 
          className="glass-card animate-fade-up"
          style={{
            border: "1px solid var(--hairline)",
            borderRadius: 16, padding: "24px", position: "relative", overflow: "hidden",
          }}
        >
          <div aria-hidden style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at 85% 50%, rgba(9,9,11,0.03) 0%, transparent 60%)",
            pointerEvents: "none",
          }} />
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start", position: "relative" }}>
            <div style={{
              width: 44, height: 44, borderRadius: 10, background: "#09090b",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}>
              <Github style={{ width: 20, height: 20, color: "#fff" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14.5, fontWeight: 700, color: "var(--ink)", margin: "0 0 4px" }}>
                GitHub App not connected
              </p>
              <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 16px", lineHeight: 1.55 }}>
                Install the RepoForge AI GitHub App to grant workspace access.
                Once authorized, GitHub will automatically redirect you here.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                <a href={githubAppUrl} target="_blank" rel="noopener noreferrer">
                  <button style={{
                    height: 34, padding: "0 14px", borderRadius: 8,
                    background: "var(--ink)", color: "var(--canvas)",
                    fontSize: 12.5, fontWeight: 600, border: "none", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 6,
                    boxShadow: "var(--shadow-xs)",
                  }}>
                    <Github style={{ width: 13, height: 13 }} />
                    Install GitHub App →
                  </button>
                </a>
              </div>
              <ManualConnectForm githubAppUrl={githubAppUrl} />
            </div>
          </div>
        </div>
      )}

      {/* Repos list */}
      {!repos.length ? (
        hasInstall ? (
          <div 
            className="animate-fade-up"
            style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "center", padding: "56px 24px", textAlign: "center",
              border: "1px dashed var(--hairline)", borderRadius: 14, background: "var(--surface-soft)",
            }}
          >
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "var(--grad-brand)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 4px 14px rgba(124,58,237,0.25)",
            }}>
              <RefreshCw style={{ width: 18, height: 18, color: "#fff" }} />
            </div>
            <p style={{ fontSize: 14.5, fontWeight: 600, color: "var(--ink)", margin: "0 0 6px" }}>
              No repositories synced yet
            </p>
            <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 20px" }}>
              Your GitHub App is connected. Sync metadata below to retrieve repository listing.
            </p>
            <SyncReposButton installationId={installs[0].installation_id} />
          </div>
        ) : null
      ) : (
        <div className="list-card animate-fade-up" style={{ borderRadius: 12 }}>
          <div className="list-card-header" style={{ padding: "14px 18px", borderBottom: "1px solid var(--hairline)" }}>
            <p className="list-card-title" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em" }}>Connected Repositories</p>
            <span style={{ fontSize: 11, color: "var(--mute)", fontWeight: 500 }}>{repos.length} synced</span>
          </div>
          {repos.map((repo, i) => (
            <div
              key={repo.id}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "14px 18px",
                borderBottom: i < repos.length - 1 ? "1px solid var(--hairline)" : "none",
                flexWrap: "wrap", transition: "background 0.1s",
              }}
              className="list-row task-row"
            >
              {/* Icon */}
              <div style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                background: "#09090b",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Github style={{ width: 14, height: 14, color: "#fff" }} />
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>
                    {repo.full_name}
                  </span>
                  {repo.is_private ? (
                    <span style={{
                      fontSize: 10, padding: "2px 7px", borderRadius: 9999,
                      background: "var(--surface-soft)", border: "1px solid var(--hairline)",
                      color: "var(--mute)", display: "inline-flex", alignItems: "center", gap: 3,
                    }}>
                      <Lock style={{ width: 8, height: 8 }} /> Private
                    </span>
                  ) : (
                    <span style={{
                      fontSize: 10, padding: "2px 7px", borderRadius: 9999,
                      background: "rgba(96,165,250,0.06)", border: "1px solid rgba(96,165,250,0.15)",
                      color: "#60a5fa", display: "inline-flex", alignItems: "center", gap: 3,
                    }}>
                      <Globe style={{ width: 8, height: 8 }} /> Public
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 11.5, color: "var(--mute)", margin: "4px 0 0", display: "flex", alignItems: "center", gap: 5 }}>
                  <GitBranch style={{ width: 9, height: 9 }} />
                  <code style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>{repo.default_branch}</code>
                  {repo.description && (
                    <span style={{
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      maxWidth: 280,
                    }}>
                      · {repo.description}
                    </span>
                  )}
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <IndexStatus status={repo.indexing_status} />

                <Link href="/dashboard/projects">
                  <button style={{
                    height: 30, padding: "0 12px", borderRadius: 6,
                    border: "1px solid var(--hairline)", background: "var(--canvas)",
                    fontSize: 12, fontWeight: 600, color: "var(--body-color)", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 4,
                    transition: "all 0.12s",
                  }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent-purple)";
                      (e.currentTarget as HTMLButtonElement).style.color = "var(--accent-purple)";
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--hairline)";
                      (e.currentTarget as HTMLButtonElement).style.color = "var(--body-color)";
                    }}
                  >
                    <Sparkles style={{ width: 11, height: 11 }} />
                    Use
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
