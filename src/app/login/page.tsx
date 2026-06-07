"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Github, Mail, ArrowRight, Check, Loader, Sparkles } from "lucide-react";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState<"github" | "magic" | null>(null);
  const [magicSent, setMagicSent] = useState(false);

  const handleGitHub = async () => {
    setLoading("github");
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next") ?? "/dashboard";
    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  };

  const handleMagic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading("magic");
    await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setLoading(null);
    setMagicSent(true);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--canvas)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background Mesh Overlay */}
      <div 
        aria-hidden 
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--grad-mesh)",
          pointerEvents: "none",
          zIndex: 0
        }}
      />

      {/* Nav */}
      <header
        style={{
          height: 56,
          borderBottom: "1px solid var(--hairline)",
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          position: "relative",
          zIndex: 10,
          background: "rgba(var(--canvas), 0.8)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)"
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            textDecoration: "none",
          }}
        >
          <div className="logo-mark" style={{ width: 24, height: 24, borderRadius: "6px" }}>
            <Sparkles style={{ width: 12, height: 12, color: "#fff" }} />
          </div>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: 15,
              color: "var(--ink)",
              letterSpacing: "-0.02em",
            }}
          >
            RepoForge AI
          </span>
        </Link>
      </header>

      {/* Content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
          position: "relative",
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 400,
            animation: "fade-up 0.35s ease both",
          }}
        >
          {/* Card */}
          <div
            className="glass-card"
            style={{
              border: "1px solid var(--hairline)",
              borderRadius: 20,
              padding: "40px 32px",
              boxShadow: "var(--shadow-lg)"
            }}
          >
            {/* Heading */}
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              {/* Glow icon */}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  background: "var(--grad-brand)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 20px",
                  boxShadow: "0 8px 24px rgba(124,58,237,0.3)",
                }}
              >
                <Sparkles style={{ width: 24, height: 24, color: "#fff" }} />
              </div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 24,
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: "var(--ink)",
                  marginBottom: 8,
                  letterSpacing: "-0.02em",
                }}
              >
                Welcome to RepoForge
              </h1>
              <p style={{ fontSize: 13.5, color: "var(--body-color)", lineHeight: 1.5, margin: 0 }}>
                Sign in to manage your AI engineering agents
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* GitHub */}
              <button
                onClick={handleGitHub}
                disabled={loading !== null}
                style={{
                  width: "100%",
                  height: 44,
                  borderRadius: 10,
                  border: "1px solid var(--hairline-strong)",
                  background: "var(--canvas)",
                  color: "var(--ink)",
                  fontSize: 13.5,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading === "github" ? 0.7 : 1,
                  transition: "all 0.15s",
                  boxShadow: "var(--shadow-xs)",
                }}
                onMouseEnter={e => {
                  if (!loading) {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--charcoal)";
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = "var(--shadow-sm)";
                  }
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--hairline-strong)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "var(--shadow-xs)";
                }}
              >
                {loading === "github"
                  ? <Loader style={{ width: 15, height: 15, animation: "spin 1s linear infinite" }} />
                  : <Github style={{ width: 16, height: 16 }} />}
                Continue with GitHub
              </button>

              {/* Divider */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "6px 0" }}>
                <div style={{ flex: 1, height: 1, background: "var(--hairline)" }} />
                <span style={{ fontSize: 11.5, color: "var(--mute)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>or</span>
                <div style={{ flex: 1, height: 1, background: "var(--hairline)" }} />
              </div>

              {/* Magic link */}
              {magicSent ? (
                <div
                  style={{
                    padding: "24px 20px",
                    borderRadius: 12,
                    border: "1px solid #bbf7d0",
                    background: "rgba(34,197,94,0.06)",
                    textAlign: "center",
                    animation: "fade-up 0.25s ease both",
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      background: "rgba(34,197,94,0.12)",
                      border: "1px solid rgba(34,197,94,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 14px",
                    }}
                  >
                    <Check style={{ width: 20, height: 20, color: "#16a34a" }} />
                  </div>
                  <p style={{ fontSize: 14, color: "#16a34a", fontWeight: 700, marginBottom: 4 }}>
                    Check your email
                  </p>
                  <p style={{ fontSize: 13, color: "var(--body-color)", lineHeight: "1.5" }}>
                    We sent a secure magic login link to <strong>{email}</strong>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleMagic} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <input
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="input-focus"
                    style={{
                      width: "100%",
                      height: 44,
                      borderRadius: 10,
                      border: "1px solid var(--hairline)",
                      background: "var(--surface-soft)",
                      color: "var(--ink)",
                      fontSize: 13.5,
                      padding: "0 16px",
                      fontFamily: "inherit",
                      boxSizing: "border-box",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={loading !== null || !email}
                    className="btn-glow"
                    style={{
                      width: "100%",
                      height: 44,
                      borderRadius: 10,
                      fontSize: 13.5,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      cursor: loading || !email ? "not-allowed" : "pointer",
                      opacity: loading === "magic" || !email ? 0.6 : 1,
                    }}
                  >
                    {loading === "magic"
                      ? <Loader style={{ width: 15, height: 15, animation: "spin 1s linear infinite" }} />
                      : <Mail style={{ width: 15, height: 15 }} />}
                    Send magic link
                    {!loading && email && <ArrowRight style={{ width: 14, height: 14, marginLeft: 2 }} />}
                  </button>
                </form>
              )}
            </div>

            <p style={{ textAlign: "center", fontSize: 11.5, color: "var(--mute)", marginTop: 24, lineHeight: 1.6 }}>
              By signing in, you agree to our{" "}
              <Link href="#" style={{ color: "var(--body)", textDecoration: "underline" }}>Terms of Service</Link>
              {" "}and{" "}
              <Link href="#" style={{ color: "var(--body)", textDecoration: "underline" }}>Privacy Policy</Link>.
            </p>
          </div>

          {/* Below card note */}
          <p style={{ textAlign: "center", fontSize: 13, color: "var(--mute)", marginTop: 24 }}>
            Don&apos;t have an account?{" "}
            <Link
              href="#"
              style={{
                color: "var(--accent-purple)",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Get started free →
            </Link>
          </p>
        </div>
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
