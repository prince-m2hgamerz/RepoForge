"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Github, Mail, ArrowRight, Check, Loader } from "lucide-react";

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
    <div style={{ minHeight: "100vh", background: "var(--canvas)", display: "flex", flexDirection: "column" }}>

      {/* Nav */}
      <header style={{ height: 56, borderBottom: "1px solid var(--hairline)", display: "flex", alignItems: "center", padding: "0 24px" }}>
        <Link
          href="/"
          style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15, color: "var(--ink)", textDecoration: "none" }}
        >
          RepoForge AI
        </Link>
      </header>

      {/* Content */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 24px" }}>
        <div style={{ width: "100%", maxWidth: 360 }}>

          {/* Heading */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 28,
                fontWeight: 600,
                lineHeight: 1.2,
                color: "var(--ink)",
                marginBottom: 8,
              }}
            >
              Sign in to RepoForge
            </h1>
            <p style={{ fontSize: 14, color: "var(--body)", lineHeight: 1.5 }}>
              Start shipping with autonomous AI agents.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* GitHub */}
            <button
              onClick={handleGitHub}
              disabled={loading !== null}
              style={{
                width: "100%",
                height: 44,
                borderRadius: 9999,
                border: "1px solid var(--hairline-strong)",
                background: "var(--canvas)",
                color: "var(--ink)",
                fontSize: 14,
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading === "github" ? 0.6 : 1,
                transition: "border-color 0.15s",
              }}
            >
              {loading === "github"
                ? <Loader className="h-4 w-4 animate-spin" />
                : <Github className="h-4 w-4" />}
              Continue with GitHub
            </button>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1, height: 1, background: "var(--hairline)" }} />
              <span style={{ fontSize: 12, color: "var(--mute)" }}>or</span>
              <div style={{ flex: 1, height: 1, background: "var(--hairline)" }} />
            </div>

            {/* Magic link */}
            {magicSent ? (
              <div style={{
                padding: "16px 20px",
                borderRadius: 12,
                border: "1px solid var(--hairline)",
                background: "var(--surface-soft)",
                textAlign: "center",
              }}>
                <Check className="h-8 w-8 mx-auto mb-3" style={{ color: "#27c93f" }} />
                <p style={{ fontSize: 14, color: "var(--ink)", fontWeight: 500, marginBottom: 4 }}>
                  Check your inbox
                </p>
                <p style={{ fontSize: 13, color: "var(--body)" }}>
                  Magic link sent to <strong>{email}</strong>
                </p>
              </div>
            ) : (
              <form onSubmit={handleMagic} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    height: 40,
                    borderRadius: 9999,
                    border: "1px solid var(--hairline)",
                    background: "var(--canvas)",
                    color: "var(--ink)",
                    fontSize: 14,
                    padding: "0 16px",
                    outline: "none",
                  }}
                />
                <button
                  type="submit"
                  disabled={loading !== null || !email}
                  style={{
                    width: "100%",
                    height: 40,
                    borderRadius: 9999,
                    border: "none",
                    background: "var(--ink)",
                    color: "var(--on-dark)",
                    fontSize: 14,
                    fontWeight: 500,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    cursor: loading || !email ? "not-allowed" : "pointer",
                    opacity: loading === "magic" ? 0.6 : 1,
                  }}
                >
                  {loading === "magic"
                    ? <Loader className="h-4 w-4 animate-spin" />
                    : <Mail className="h-4 w-4" />}
                  Send magic link
                </button>
              </form>
            )}
          </div>

          <p style={{ textAlign: "center", fontSize: 12, color: "var(--mute)", marginTop: 24 }}>
            By signing in you agree to our{" "}
            <Link href="#" style={{ color: "var(--body)", textDecoration: "underline" }}>Terms</Link>
            {" "}and{" "}
            <Link href="#" style={{ color: "var(--body)", textDecoration: "underline" }}>Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
