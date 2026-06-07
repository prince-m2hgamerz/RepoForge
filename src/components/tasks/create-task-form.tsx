"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader, Github, Database, Sparkles, ArrowRight } from "lucide-react";

interface CreateTaskFormProps {
  repositories: { id: string; full_name: string }[];
  providers: { id: string; label: string; provider: string; model: string }[];
  onClose: () => void;
}

export function CreateTaskForm({ repositories, providers, onClose }: CreateTaskFormProps) {
  const [title, setTitle]           = useState("");
  const [description, setDescription] = useState("");
  const [repoId, setRepoId]         = useState(repositories[0]?.id ?? "");
  const [providerId, setProviderId] = useState(providers[0]?.id ?? "");
  const [loading, setLoading]       = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !repoId) return;
    setLoading(true);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repository_id: repoId, title, description, provider_id: providerId }),
    });
    setLoading(false);
    if (res.ok) { onClose(); router.refresh(); }
  };

  const selectStyle: React.CSSProperties = {
    width: "100%", height: 42, padding: "0 14px",
    borderRadius: 10, border: "1px solid var(--hairline)",
    background: "var(--surface-soft)", color: "var(--ink)",
    fontSize: 13.5, fontFamily: "inherit", outline: "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
    cursor: "pointer", appearance: "auto",
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)",
        padding: 16,
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          width: "100%", maxWidth: 480,
          background: "var(--canvas)",
          borderRadius: 20,
          border: "1px solid var(--hairline)",
          boxShadow: "var(--shadow-lg)",
          animation: "modal-in 0.2s ease both",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "18px 22px",
          borderBottom: "1px solid var(--hairline)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 9,
              background: "var(--grad-brand)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px rgba(124,58,237,0.35)",
            }}>
              <Sparkles style={{ width: 14, height: 14, color: "#fff" }} />
            </div>
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)", margin: 0 }}>New Task</h2>
              <p style={{ fontSize: 11.5, color: "var(--mute)", margin: 0 }}>Create an AI agent task</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 30, height: 30, borderRadius: "50%",
              border: "1px solid var(--hairline)", background: "var(--canvas)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "var(--mute)", transition: "all 0.12s",
            }}
          >
            <X style={{ width: 13, height: 13 }} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Title */}
          <div>
            <label style={{ fontSize: 12.5, fontWeight: 600, color: "var(--charcoal)", display: "block", marginBottom: 6 }}>
              Task Description <span style={{ color: "#f87171" }}>*</span>
            </label>
            <input
              placeholder="e.g. Add dark mode to the dashboard"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              style={{
                width: "100%", height: 44, padding: "0 14px",
                borderRadius: 10, border: "1px solid var(--hairline)",
                background: "var(--surface-soft)", color: "var(--ink)",
                fontSize: 13.5, fontFamily: "inherit", outline: "none",
                transition: "border-color 0.15s, box-shadow 0.15s",
                boxSizing: "border-box",
              }}
              onFocus={e => {
                e.target.style.borderColor = "var(--accent-purple)";
                e.target.style.boxShadow   = "0 0 0 3px rgba(124,58,237,0.08)";
              }}
              onBlur={e => {
                e.target.style.borderColor = "var(--hairline)";
                e.target.style.boxShadow   = "none";
              }}
            />
          </div>

          {/* Description */}
          <div>
            <label style={{ fontSize: 12.5, fontWeight: 600, color: "var(--charcoal)", display: "block", marginBottom: 6 }}>
              Additional context <span style={{ color: "var(--mute)", fontWeight: 400 }}>(optional)</span>
            </label>
            <textarea
              placeholder="Provide extra context, requirements, or constraints for the agent..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              style={{
                width: "100%", padding: "10px 14px",
                borderRadius: 10, border: "1px solid var(--hairline)",
                background: "var(--surface-soft)", color: "var(--ink)",
                fontSize: 13, lineHeight: 1.55, fontFamily: "inherit", outline: "none",
                resize: "none", transition: "border-color 0.15s, box-shadow 0.15s",
                boxSizing: "border-box",
              }}
              onFocus={e => {
                e.target.style.borderColor = "var(--accent-purple)";
                e.target.style.boxShadow   = "0 0 0 3px rgba(124,58,237,0.08)";
              }}
              onBlur={e => {
                e.target.style.borderColor = "var(--hairline)";
                e.target.style.boxShadow   = "none";
              }}
            />
          </div>

          {/* Repo + Provider row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "var(--charcoal)", display: "flex", alignItems: "center", gap: 5, marginBottom: 6 }}>
                <Github style={{ width: 11, height: 11 }} />
                Repository
              </label>
              <select
                value={repoId}
                onChange={e => setRepoId(e.target.value)}
                style={selectStyle}
                onFocus={e => {
                  e.target.style.borderColor = "var(--accent-purple)";
                  e.target.style.boxShadow   = "0 0 0 3px rgba(124,58,237,0.08)";
                }}
                onBlur={e => {
                  e.target.style.borderColor = "var(--hairline)";
                  e.target.style.boxShadow   = "none";
                }}
              >
                {repositories.length === 0
                  ? <option value="">No repos — sync first</option>
                  : repositories.map(r => <option key={r.id} value={r.id}>{r.full_name}</option>)
                }
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "var(--charcoal)", display: "flex", alignItems: "center", gap: 5, marginBottom: 6 }}>
                <Database style={{ width: 11, height: 11 }} />
                AI Provider
              </label>
              <select
                value={providerId}
                onChange={e => setProviderId(e.target.value)}
                style={selectStyle}
                onFocus={e => {
                  e.target.style.borderColor = "var(--accent-purple)";
                  e.target.style.boxShadow   = "0 0 0 3px rgba(124,58,237,0.08)";
                }}
                onBlur={e => {
                  e.target.style.borderColor = "var(--hairline)";
                  e.target.style.boxShadow   = "none";
                }}
              >
                {providers.length === 0
                  ? <option value="">No providers — add one first</option>
                  : providers.map(p => <option key={p.id} value={p.id}>{p.label} ({p.model})</option>)
                }
              </select>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1, height: 42, borderRadius: 10,
                border: "1px solid var(--hairline)", background: "var(--canvas)",
                color: "var(--body-color)", fontSize: 13.5, fontWeight: 500,
                cursor: "pointer", transition: "all 0.12s",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !title || !repoId}
              style={{
                flex: 2, height: 42, borderRadius: 10,
                background: "var(--grad-brand)", color: "#fff",
                fontSize: 13.5, fontWeight: 600, border: "none",
                cursor: loading || !title || !repoId ? "not-allowed" : "pointer",
                opacity: loading || !title || !repoId ? 0.6 : 1,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                boxShadow: "0 4px 14px rgba(124,58,237,0.35)",
                transition: "all 0.15s",
              }}
            >
              {loading
                ? <><Loader style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> Starting…</>
                : <><Sparkles style={{ width: 14, height: 14 }} /> Run Task <ArrowRight style={{ width: 13, height: 13 }} /></>
              }
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);  }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
