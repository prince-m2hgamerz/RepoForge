"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Loader, Trash2, Check, Shield, Sparkles, Plus,
  Star, Zap, Globe, Server, Database, ChevronDown,
} from "lucide-react";
import type { LLMProvider, ProviderName } from "@/types";

// ─── Provider config ──────────────────────────────────────────────────────────
const PROVIDERS: {
  name: ProviderName; label: string; models: string[];
  placeholder: string; color: string; bg: string; emoji: string; isLocal?: boolean;
}[] = [
  {
    name: "openai", label: "OpenAI", emoji: "⚡",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
    placeholder: "sk-…", color: "#10a37f", bg: "rgba(16,163,127,0.08)",
  },
  {
    name: "anthropic", label: "Anthropic", emoji: "🤖",
    models: ["claude-3-5-sonnet-20241022", "claude-3-opus-20240229", "claude-3-haiku-20240307"],
    placeholder: "sk-ant-…", color: "#d97706", bg: "rgba(217,119,6,0.08)",
  },
  {
    name: "gemini", label: "Google Gemini", emoji: "✨",
    models: ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.0-flash-exp"],
    placeholder: "AIza…", color: "#4285f4", bg: "rgba(66,133,244,0.08)",
  },
  {
    name: "groq", label: "Groq", emoji: "🚀",
    models: ["llama-3.3-70b-versatile", "llama-3.1-70b-versatile", "mixtral-8x7b-32768", "llama3-70b-8192"],
    placeholder: "gsk_…", color: "#f97316", bg: "rgba(249,115,22,0.08)",
  },
  {
    name: "deepseek", label: "DeepSeek", emoji: "🐋",
    models: ["deepseek-chat", "deepseek-coder", "deepseek-reasoner"],
    placeholder: "sk-…", color: "#0ea5e9", bg: "rgba(14,165,233,0.08)",
  },
  {
    name: "openrouter", label: "OpenRouter", emoji: "🌐",
    models: ["openai/gpt-4o", "anthropic/claude-3.5-sonnet", "google/gemini-pro-1.5", "meta-llama/llama-3.1-70b-instruct"],
    placeholder: "sk-or-…", color: "#8b5cf6", bg: "rgba(139,92,246,0.08)",
  },
  {
    name: "ollama", label: "Ollama (Local)", emoji: "🏠",
    models: ["llama3.1", "codellama", "mistral", "qwen2.5-coder"],
    placeholder: "no key needed", color: "#22c55e", bg: "rgba(34,197,94,0.08)",
    isLocal: true,
  },
];

const PROVIDER_ICON: Record<string, string> = {
  openai: "O", anthropic: "A", gemini: "G",
  groq: "⚡", deepseek: "D", openrouter: "R", ollama: "🏠",
};

export default function ProvidersClient({ existingProviders }: { existingProviders: LLMProvider[] }) {
  const [keys, setKeys]     = useState<Record<string, string>>({});
  const [models, setModels] = useState<Record<string, string>>({});
  const [loading, setLoading]   = useState<string | null>(null);
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const [ollamaStatus, setOllamaStatus] = useState<"checking" | "online" | "offline">("checking");
  const router = useRouter();

  useEffect(() => {
    fetch("/api/providers/ollama-models")
      .then(r => r.json())
      .then(data => {
        if (data.models?.length > 0) {
          setOllamaModels(data.models);
          setModels(prev => ({ ...prev, ollama: data.models[0] }));
          setOllamaStatus("online");
        } else {
          setOllamaStatus("offline");
        }
      })
      .catch(() => setOllamaStatus("offline"));
  }, []);

  const save = async (name: ProviderName, defaultLabel: string) => {
    setLoading(name);
    const selectedModel = models[name] ?? (
      name === "ollama" && ollamaModels.length > 0
        ? ollamaModels[0]
        : PROVIDERS.find(p => p.name === name)!.models[0]
    );
    await fetch("/api/providers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: name,
        api_key: keys[name] ?? "",
        model: selectedModel,
        label: `${defaultLabel} (${selectedModel})`,
      }),
    });
    setLoading(null);
    setKeys(p => ({ ...p, [name]: "" }));
    router.refresh();
  };

  const del = async (id: string) => {
    setLoading(id);
    await fetch(`/api/providers/${id}`, { method: "DELETE" });
    setLoading(null);
    router.refresh();
  };

  const setDefault = async (id: string) => {
    setLoading(id);
    await fetch(`/api/providers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_default: true }),
    });
    setLoading(null);
    router.refresh();
  };

  const getModels = (name: string) =>
    name === "ollama" && ollamaModels.length > 0
      ? ollamaModels
      : PROVIDERS.find(p => p.name === name)!.models;

  const inputStyle: React.CSSProperties = {
    flex: 1, height: 38, borderRadius: 9, border: "1px solid var(--hairline)",
    background: "var(--surface-soft)", color: "var(--ink)",
    fontSize: 13, padding: "0 12px", outline: "none",
    fontFamily: "var(--font-mono)", transition: "border-color 0.15s, box-shadow 0.15s",
    boxSizing: "border-box",
  };

  const selectStyle: React.CSSProperties = {
    height: 38, borderRadius: 9, border: "1px solid var(--hairline)",
    background: "var(--canvas)", color: "var(--ink)",
    fontSize: 13, padding: "0 10px", outline: "none",
    cursor: "pointer", minWidth: 180, maxWidth: 220,
  };

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <div>
          <h1 className="page-heading">AI Providers</h1>
          <p className="page-subheading">Connect LLM providers. You can add multiple and switch defaults.</p>
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "5px 12px", borderRadius: 9999,
          background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)",
          fontSize: 12, color: "#22c55e", fontWeight: 500,
        }}>
          <Shield style={{ width: 11, height: 11 }} />
          Keys encrypted AES-256-GCM
        </div>
      </div>

      {/* Connected providers */}
      {existingProviders.length > 0 && (
        <div>
          <p style={{
            fontSize: 10.5, fontWeight: 700, color: "var(--mute)",
            textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12,
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <Check style={{ width: 10, height: 10, color: "#4ade80" }} />
            Connected ({existingProviders.length})
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {existingProviders.map(p => {
              const meta = PROVIDERS.find(pr => pr.name === p.provider);
              return (
                <div
                  key={p.id}
                  className={p.is_default ? "provider-card default-card" : "provider-card"}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {/* Icon */}
                    <div style={{
                      width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                      background: meta?.bg ?? "var(--surface-soft)",
                      border: `1px solid ${meta?.color ?? "var(--hairline)"}30`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18,
                    }}>
                      {meta?.emoji ?? "🤖"}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>
                          {p.label}
                        </span>
                        {p.is_default && (
                          <span style={{
                            fontSize: 10, fontWeight: 700,
                            padding: "2px 8px", borderRadius: 9999,
                            background: "var(--grad-brand)", color: "#fff",
                            display: "inline-flex", alignItems: "center", gap: 4,
                          }}>
                            <Star style={{ width: 8, height: 8 }} />
                            Default
                          </span>
                        )}
                        <span style={{
                          width: 6, height: 6, borderRadius: "50%",
                          background: "#4ade80",
                          boxShadow: "0 0 6px rgba(74,222,128,0.6)",
                          flexShrink: 0,
                        }} />
                      </div>
                      <p style={{ fontSize: 11.5, color: "var(--mute)", fontFamily: "var(--font-mono)", margin: "3px 0 0" }}>
                        {p.model}
                      </p>
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", alignItems: "center", gap: 7, flexShrink: 0 }}>
                      {!p.is_default && (
                        <button
                          onClick={() => setDefault(p.id)}
                          disabled={loading !== null}
                          style={{
                            height: 30, padding: "0 12px", borderRadius: 7,
                            border: "1px solid var(--hairline)", background: "var(--canvas)",
                            fontSize: 11.5, fontWeight: 500, color: "var(--body-color)",
                            cursor: "pointer", transition: "all 0.12s",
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
                          Set default
                        </button>
                      )}
                      <button
                        onClick={() => del(p.id)}
                        disabled={loading === p.id}
                        style={{
                          width: 30, height: 30, borderRadius: 7,
                          border: "1px solid var(--hairline)", background: "var(--canvas)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          cursor: "pointer", transition: "all 0.12s",
                        }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(248,113,113,0.4)";
                          (e.currentTarget as HTMLButtonElement).style.background = "rgba(248,113,113,0.06)";
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--hairline)";
                          (e.currentTarget as HTMLButtonElement).style.background = "var(--canvas)";
                        }}
                      >
                        {loading === p.id
                          ? <Loader style={{ width: 12, height: 12, animation: "spin 1s linear infinite", color: "var(--mute)" }} />
                          : <Trash2 style={{ width: 12, height: 12, color: "#f87171" }} />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add providers */}
      <div>
        <p style={{
          fontSize: 10.5, fontWeight: 700, color: "var(--mute)",
          textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <Plus style={{ width: 10, height: 10 }} />
          Add Provider
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {PROVIDERS.map(prov => {
            const isOllamaOnline = prov.name === "ollama" && ollamaStatus === "online";
            const isOllamaOffline = prov.name === "ollama" && ollamaStatus === "offline";
            const hasKey = keys[prov.name]?.trim();
            const canAdd = prov.isLocal ? true : !!hasKey;

            return (
              <div
                key={prov.name}
                style={{
                  border: "1px solid var(--hairline)",
                  borderRadius: 14, padding: "16px 20px",
                  background: "var(--canvas)",
                  transition: "border-color 0.15s, box-shadow 0.15s",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "var(--hairline-strong)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--shadow-xs)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "var(--hairline)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                }}
              >
                {/* Provider header */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: prov.bg, border: `1px solid ${prov.color}30`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 18, flexShrink: 0,
                  }}>
                    {prov.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>{prov.label}</span>
                      {prov.name === "ollama" && (
                        <span style={{
                          fontSize: 10.5, fontWeight: 600,
                          padding: "2px 8px", borderRadius: 9999,
                          background: isOllamaOnline ? "rgba(74,222,128,0.1)" : isOllamaOffline ? "rgba(248,113,113,0.1)" : "rgba(163,163,163,0.1)",
                          color: isOllamaOnline ? "#4ade80" : isOllamaOffline ? "#f87171" : "var(--mute)",
                          border: `1px solid ${isOllamaOnline ? "rgba(74,222,128,0.25)" : isOllamaOffline ? "rgba(248,113,113,0.25)" : "var(--hairline)"}`,
                          display: "inline-flex", alignItems: "center", gap: 4,
                        }}>
                          <span style={{
                            width: 5, height: 5, borderRadius: "50%",
                            background: isOllamaOnline ? "#4ade80" : isOllamaOffline ? "#f87171" : "var(--mute)",
                          }} />
                          {ollamaStatus === "checking" ? "Checking…" : isOllamaOnline ? `Online · ${ollamaModels.length} models` : "Offline"}
                        </span>
                      )}
                    </div>
                    {prov.isLocal && (
                      <p style={{ fontSize: 11, color: "var(--mute)", margin: "2px 0 0" }}>
                        Local · http://localhost:11434
                      </p>
                    )}
                  </div>
                </div>

                {/* Input row */}
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  {/* API key input */}
                  <input
                    type="password"
                    placeholder={prov.placeholder}
                    value={keys[prov.name] ?? ""}
                    onChange={e => setKeys(k => ({ ...k, [prov.name]: e.target.value }))}
                    disabled={prov.isLocal}
                    style={{
                      ...inputStyle,
                      background: prov.isLocal ? "var(--surface-mid)" : "var(--canvas)",
                      opacity: prov.isLocal ? 0.6 : 1,
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = prov.color;
                      e.target.style.boxShadow   = `0 0 0 3px ${prov.color}18`;
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = "var(--hairline)";
                      e.target.style.boxShadow   = "none";
                    }}
                  />

                  {/* Model select */}
                  <select
                    value={models[prov.name] ?? getModels(prov.name)[0]}
                    onChange={e => setModels(m => ({ ...m, [prov.name]: e.target.value }))}
                    style={selectStyle}
                    onFocus={e => {
                      e.target.style.borderColor = prov.color;
                      e.target.style.boxShadow   = `0 0 0 3px ${prov.color}18`;
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = "var(--hairline)";
                      e.target.style.boxShadow   = "none";
                    }}
                  >
                    {getModels(prov.name).map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>

                  {/* Add button */}
                  <button
                    onClick={() => save(prov.name, prov.label)}
                    disabled={loading === prov.name || !canAdd || (prov.isLocal && isOllamaOffline)}
                    style={{
                      height: 38, padding: "0 16px", borderRadius: 9,
                      background: canAdd && !(prov.isLocal && isOllamaOffline)
                        ? prov.color
                        : "var(--surface-soft)",
                      color: canAdd && !(prov.isLocal && isOllamaOffline) ? "#fff" : "var(--mute)",
                      fontSize: 13, fontWeight: 600, border: "none",
                      cursor: loading === prov.name || !canAdd || (prov.isLocal && isOllamaOffline)
                        ? "not-allowed" : "pointer",
                      opacity: loading === prov.name || !canAdd || (prov.isLocal && isOllamaOffline) ? 0.55 : 1,
                      display: "flex", alignItems: "center", gap: 6,
                      transition: "all 0.15s", flexShrink: 0,
                      boxShadow: canAdd && !(prov.isLocal && isOllamaOffline)
                        ? `0 4px 12px ${prov.color}40` : "none",
                    }}
                  >
                    {loading === prov.name
                      ? <Loader style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} />
                      : <Plus style={{ width: 13, height: 13 }} />}
                    {loading === prov.name ? "Adding…" : "Add"}
                  </button>
                </div>

                {/* Ollama offline hint */}
                {prov.name === "ollama" && isOllamaOffline && (
                  <p style={{ fontSize: 11.5, color: "#f87171", marginTop: 10, marginBottom: 0 }}>
                    Ollama not detected at localhost:11434. Start Ollama and reload this page.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Security note */}
      <div style={{
        display: "flex", alignItems: "flex-start", gap: 10,
        padding: "12px 16px", borderRadius: 10,
        background: "rgba(34,197,94,0.05)",
        border: "1px solid rgba(34,197,94,0.2)",
      }}>
        <Shield style={{ width: 14, height: 14, color: "#4ade80", flexShrink: 0, marginTop: 1 }} />
        <p style={{ fontSize: 12.5, color: "var(--body-color)", margin: 0, lineHeight: 1.55 }}>
          API keys are encrypted with <strong>AES-256-GCM</strong> before database storage and are
          never returned raw in API responses. Ollama runs entirely locally with no data leaving your machine.
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
