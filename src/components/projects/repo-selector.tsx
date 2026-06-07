"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Github, ChevronDown, Loader, Lock, Globe, Zap, Bot } from "lucide-react";

interface Repo     { id: string; full_name: string; description: string | null; is_private: boolean; indexing_status: string; }
interface Provider { id: string; label: string; provider: string; model: string; }

interface Props {
  repos: Repo[];
  providers: Provider[];
  githubAppUrl: string;
  hasInstallation?: boolean;
}

export default function RepoSelector({ repos, providers, githubAppUrl, hasInstallation }: Props) {
  const [repo, setRepo]         = useState<Repo | null>(repos[0] ?? null);
  const [provider, setProvider] = useState<Provider | null>(providers[0] ?? null);
  const [repoOpen, setRepoOpen] = useState(false);
  const [provOpen, setProvOpen] = useState(false);
  const [loading, setLoading]   = useState(false);
  const router = useRouter();

  const start = async () => {
    if (!repo || !provider) return;
    setLoading(true);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repository_id: repo.id, provider_id: provider.id, title: "New Task", description: "", status: "idle" }),
    });
    if (res.ok) { const t = await res.json(); router.push(`/dashboard/chat/${t.id}`); }
    else setLoading(false);
  };

  if (!repos.length) {
    if (hasInstallation) return null;

    return (
      <div 
        className="glass-card animate-fade-up"
        style={{
          maxWidth: 480, margin: "24px auto 0",
          border: "1px solid var(--hairline)", borderRadius: 14,
          padding: "48px 32px", textAlign: "center",
          boxShadow: "var(--shadow-md)"
        }}
      >
        <div style={{ 
          width: 48, height: 48, borderRadius: 12, 
          background: "var(--surface-soft)", border: "1px solid var(--hairline)", 
          display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" 
        }}>
          <Github style={{ width: 20, height: 20, color: "var(--ink)" }} />
        </div>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: "var(--ink)", marginBottom: 8, letterSpacing: "-0.01em" }}>
          No repositories connected
        </h3>
        <p style={{ fontSize: 13.5, color: "var(--body-color)", marginBottom: 24, lineHeight: 1.55 }}>
          Install the RepoForge GitHub App on your account or organization to sync repositories.
        </p>
        <a href={githubAppUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          <button style={{ 
            borderRadius: 8, height: 38, padding: "0 16px", 
            background: "var(--ink)", color: "var(--canvas)", 
            fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer", 
            display: "inline-flex", alignItems: "center", gap: 7,
            boxShadow: "var(--shadow-xs)"
          }}>
            <Github style={{ width: 14, height: 14 }} /> Install GitHub App
          </button>
        </a>
      </div>
    );
  }

  const Dropdown = ({
    open, toggle, label, sublabel, leftIcon, children,
  }: {
    open: boolean; toggle: () => void; label: string; sublabel?: string;
    leftIcon: React.ReactNode; children: React.ReactNode;
  }) => (
    <div style={{ position: "relative" }}>
      <button
        onClick={toggle}
        style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 12, padding: "12px 18px", borderRadius: 8,
          border: `1px solid ${open ? "var(--accent-purple)" : "var(--hairline)"}`,
          background: "var(--canvas)", cursor: "pointer",
          transition: "border-color 0.15s, box-shadow 0.15s",
          boxShadow: open ? "0 0 0 3px rgba(124,58,237,0.06)" : "none"
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <span style={{ color: "var(--mute)", flexShrink: 0, display: "flex", alignItems: "center" }}>{leftIcon}</span>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
          {sublabel && <span style={{ fontSize: 11.5, color: "var(--mute)", whiteSpace: "nowrap", background: "var(--surface-soft)", padding: "1px 6px", borderRadius: 4, border: "1px solid var(--hairline)" }}>{sublabel}</span>}
        </span>
        <ChevronDown style={{ width: 15, height: 15, color: "var(--mute)", flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
      </button>

      {open && (
        <div 
          className="glass-card animate-fade-up"
          style={{
            position: "absolute", zIndex: 50, top: "calc(100% + 6px)", left: 0, right: 0,
            border: "1px solid var(--hairline-strong)", borderRadius: 12,
            background: "var(--canvas)", boxShadow: "var(--shadow-md)",
            overflow: "hidden",
          }}
        >
          <div style={{ maxHeight: 260, overflowY: "auto" }}>{children}</div>
        </div>
      )}
    </div>
  );

  return (
    <div 
      className="glass-card animate-fade-up"
      style={{ 
        maxWidth: 480, margin: "0 auto", 
        display: "flex", flexDirection: "column", gap: 16,
        padding: "28px 24px", borderRadius: 14,
        border: "1px solid var(--hairline)",
        boxShadow: "var(--shadow-sm)"
      }}
    >
      {/* Repo dropdown */}
      <div>
        <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--body-color)", marginBottom: 6 }}>Target Repository</label>
        <Dropdown
          open={repoOpen}
          toggle={() => { setRepoOpen(o => !o); setProvOpen(false); }}
          label={repo?.full_name ?? "Select a repository"}
          leftIcon={<Github style={{ width: 14, height: 14 }} />}
          sublabel={repo ? (repo.is_private ? "Private" : "Public") : undefined}
        >
          {repos.map(r => (
            <button
              key={r.id}
              onClick={() => { setRepo(r); setRepoOpen(false); }}
              style={{
                width: "100%", display: "flex", alignItems: "flex-start", gap: 10,
                padding: "12px 14px", textAlign: "left",
                background: repo?.id === r.id ? "var(--surface-soft)" : "transparent",
                border: "none", borderBottom: "1px solid var(--hairline)", cursor: "pointer",
                transition: "background 0.1s"
              }}
              className="hover:bg-[--surface-soft]"
            >
              <Github style={{ width: 14, height: 14, color: "var(--mute)", marginTop: 2, flexShrink: 0 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{r.full_name}</span>
                  {r.is_private ? <Lock style={{ width: 10, height: 10, color: "var(--mute)" }} /> : <Globe style={{ width: 10, height: 10, color: "var(--mute)" }} />}
                </div>
                {r.description && <p style={{ fontSize: 12, color: "var(--mute)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.description}</p>}
                <span style={{ 
                  fontSize: 10.5, fontWeight: 600,
                  color: r.indexing_status === "completed" ? "#22c55e" : "#fbbf24", 
                  marginTop: 4, display: "block" 
                }}>
                  {r.indexing_status === "completed" ? "✓ Indexed" : `⏳ ${r.indexing_status}`}
                </span>
              </div>
            </button>
          ))}
        </Dropdown>
      </div>

      {/* Provider dropdown */}
      {providers.length > 0 ? (
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--body-color)", marginBottom: 6 }}>AI Model Provider</label>
          <Dropdown
            open={provOpen}
            toggle={() => { setProvOpen(o => !o); setRepoOpen(false); }}
            label={provider ? `${provider.label}` : "Select a provider"}
            sublabel={provider?.model}
            leftIcon={<Zap style={{ width: 14, height: 14 }} />}
          >
            {providers.map(p => (
              <button
                key={p.id}
                onClick={() => { setProvider(p); setProvOpen(false); }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 10,
                  padding: "12px 14px", textAlign: "left",
                  background: provider?.id === p.id ? "var(--surface-soft)" : "transparent",
                  border: "none", borderBottom: "1px solid var(--hairline)", cursor: "pointer",
                  transition: "background 0.1s"
                }}
                className="hover:bg-[--surface-soft]"
              >
                <Zap style={{ width: 13, height: 13, color: "var(--mute)", flexShrink: 0 }} />
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{p.label}</span>
                  <span style={{ fontSize: 11, color: "var(--mute)", fontFamily: "var(--font-mono)", background: "var(--surface-soft)", padding: "1px 5px", borderRadius: 4, border: "1px solid var(--hairline)" }}>{p.model}</span>
                </div>
              </button>
            ))}
          </Dropdown>
        </div>
      ) : (
        <div style={{ padding: "12px 16px", borderRadius: 8, border: "1px solid var(--hairline)", background: "var(--surface-soft)" }}>
          <p style={{ fontSize: 13, color: "var(--body-color)", margin: 0 }}>
            No AI providers configured.{" "}
            <a href="/dashboard/providers" style={{ color: "var(--accent-purple)", fontWeight: 600, textDecoration: "none" }} className="hover:underline">Add credentials →</a>
          </p>
        </div>
      )}

      <button
        onClick={start}
        disabled={!repo || !provider || loading}
        className={repo && provider && !loading ? "btn-glow" : ""}
        style={{
          width: "100%", height: 40, borderRadius: 8,
          background: repo && provider && !loading ? "" : "var(--surface-soft)",
          color: repo && provider && !loading ? "#fff" : "var(--mute)",
          fontSize: 13.5, fontWeight: 600, border: "none",
          cursor: !repo || !provider || loading ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.15s",
          marginTop: 8
        }}
      >
        {loading
          ? <><Loader style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> Starting swarm…</>
          : <><Bot style={{ width: 15, height: 15 }} /> Start Agent Session</>}
      </button>
    </div>
  );
}
