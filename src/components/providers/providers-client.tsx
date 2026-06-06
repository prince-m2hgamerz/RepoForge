"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader, Trash2, Check } from "lucide-react";
import type { LLMProvider, ProviderName } from "@/types";

const PROVIDERS: { name: ProviderName; label: string; models: string[]; placeholder: string }[] = [
  { name: "openai",     label: "OpenAI",          models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],                  placeholder: "sk-…" },
  { name: "anthropic",  label: "Anthropic",        models: ["claude-3-5-sonnet-20241022", "claude-3-haiku-20240307"], placeholder: "sk-ant-…" },
  { name: "gemini",     label: "Google Gemini",    models: ["gemini-1.5-pro", "gemini-1.5-flash"],                   placeholder: "AIza…" },
  { name: "groq",       label: "Groq",             models: ["llama-3.1-70b-versatile", "mixtral-8x7b-32768"],        placeholder: "gsk_…" },
  { name: "deepseek",   label: "DeepSeek",         models: ["deepseek-chat", "deepseek-coder"],                      placeholder: "sk-…" },
  { name: "openrouter", label: "OpenRouter",       models: ["openai/gpt-4o", "anthropic/claude-3.5-sonnet"],         placeholder: "sk-or-…" },
  { name: "ollama",     label: "Ollama (Local)",   models: ["llama3.1", "codellama", "mistral"],                     placeholder: "no key needed" },
];

export default function ProvidersClient({ existingProviders }: { existingProviders: LLMProvider[] }) {
  const [keys, setKeys]     = useState<Record<string, string>>({});
  const [models, setModels] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();

  const save = async (name: ProviderName, label: string) => {
    setLoading(name);
    await fetch("/api/providers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: name,
        api_key: keys[name] ?? "",
        model: models[name] ?? PROVIDERS.find(p => p.name === name)!.models[0],
        label,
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

  const connected = new Map(existingProviders.map(p => [p.provider, p]));

  return (
    <div style={{ maxWidth: 680 }}>
      {/* Heading */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, color: "var(--ink)", marginBottom: 6 }}>
          AI Providers
        </h1>
        <p style={{ fontSize: 14, color: "var(--body)" }}>
          Connect your LLM providers. Keys are encrypted with AES-256-GCM before storage.
        </p>
      </div>

      {/* Connected */}
      {existingProviders.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 12, fontWeight: 500, color: "var(--mute)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
            Connected
          </p>
          <div style={{ border: "1px solid var(--hairline)", borderRadius: 12, overflow: "hidden" }}>
            {existingProviders.map((p, i) => (
              <div
                key={p.id}
                style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                  borderBottom: i < existingProviders.length - 1 ? "1px solid var(--hairline)" : "none",
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#27c93f", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)" }}>{p.label}</p>
                  <p style={{ fontSize: 12, color: "var(--mute)", fontFamily: "var(--font-mono)" }}>{p.model}</p>
                </div>
                {p.is_default && (
                  <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 9999, border: "1px solid var(--hairline)", color: "var(--body)" }}>
                    Default
                  </span>
                )}
                <button
                  onClick={() => del(p.id)}
                  disabled={loading === p.id}
                  style={{ width: 30, height: 30, borderRadius: 9999, border: "1px solid var(--hairline)", background: "var(--canvas)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                >
                  {loading === p.id
                    ? <Loader style={{ width: 13, height: 13, animation: "spin 1s linear infinite", color: "var(--mute)" }} />
                    : <Trash2 style={{ width: 13, height: 13, color: "#ef4444" }} />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add providers */}
      <p style={{ fontSize: 12, fontWeight: 500, color: "var(--mute)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
        Add Provider
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {PROVIDERS.map(p => {
          const isConnected = connected.has(p.name);
          return (
            <div
              key={p.name}
              style={{
                border: "1px solid var(--hairline)",
                borderRadius: 12,
                padding: "16px 20px",
                background: "var(--canvas)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--surface-soft)", border: "1px solid var(--hairline)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 13, color: "var(--ink)" }}>
                  {p.label[0]}
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)" }}>{p.label}</p>
                  <p style={{ fontSize: 12, color: "var(--mute)", display: "flex", alignItems: "center", gap: 4 }}>
                    {isConnected ? (
                      <><Check style={{ width: 11, height: 11, color: "#27c93f" }} /> Connected</>
                    ) : "Not configured"}
                  </p>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "center" }}>
                <input
                  type="password"
                  placeholder={p.placeholder}
                  value={keys[p.name] ?? ""}
                  onChange={e => setKeys(k => ({ ...k, [p.name]: e.target.value }))}
                  style={{
                    height: 36, borderRadius: 9999, border: "1px solid var(--hairline)",
                    background: "var(--canvas)", color: "var(--ink)",
                    fontSize: 13, padding: "0 14px", outline: "none",
                    fontFamily: "var(--font-mono)",
                  }}
                />
                <select
                  value={models[p.name] ?? p.models[0]}
                  onChange={e => setModels(m => ({ ...m, [p.name]: e.target.value }))}
                  style={{
                    height: 36, borderRadius: 9999, border: "1px solid var(--hairline)",
                    background: "var(--canvas)", color: "var(--ink)",
                    fontSize: 13, padding: "0 14px", outline: "none", cursor: "pointer",
                  }}
                >
                  {p.models.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <button
                  onClick={() => save(p.name, p.label)}
                  disabled={loading === p.name || (p.name !== "ollama" && !keys[p.name])}
                  style={{
                    height: 36, borderRadius: 9999, padding: "0 20px",
                    background: keys[p.name] || p.name === "ollama" ? "var(--ink)" : "var(--surface-soft)",
                    color: keys[p.name] || p.name === "ollama" ? "var(--on-dark)" : "var(--mute)",
                    fontSize: 13, fontWeight: 500, border: "none",
                    cursor: loading === p.name || (p.name !== "ollama" && !keys[p.name]) ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", gap: 6,
                    transition: "background 0.15s",
                  }}
                >
                  {loading === p.name
                    ? <Loader style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} />
                    : "Save"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 20, padding: "12px 16px", borderRadius: 8, border: "1px solid var(--hairline)", background: "var(--surface-soft)" }}>
        <p style={{ fontSize: 13, color: "var(--body)" }}>
          ✓ API keys are encrypted with AES-256-GCM before storage and are never returned in any API response.
        </p>
      </div>
    </div>
  );
}
