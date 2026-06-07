"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Copy, Check, ChevronDown, ArrowRight,
  Search, Code, Shield, GitBranch, Bot, Eye,
  Github, Menu, X, Zap, Sparkles, Terminal as TerminalIcon
} from "lucide-react";

/* ─── TERMINAL ─────────────────────────────────────────── */
function TerminalCard() {
  const [activeTab, setActiveTab] = useState<"connect" | "run">("connect");

  return (
    <div
      className="terminal-card font-mono animate-fade-up"
      style={{
        marginTop: 48,
        maxWidth: 640,
        margin: "48px auto 0",
        textAlign: "left",
        background: "var(--surface-dark)",
        color: "var(--on-dark)",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "var(--shadow-lg), var(--shadow-glow-purple)",
        position: "relative",
        overflow: "hidden",
        borderRadius: "14px",
      }}
    >
      {/* Top Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 18px",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        background: "rgba(0,0,0,0.3)"
      }}>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f56", display: "inline-block" }} />
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffbd2e", display: "inline-block" }} />
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#27c93f", display: "inline-block" }} />
        </div>
        
        {/* CLI Tabs */}
        <div style={{ display: "flex", gap: 4 }}>
          <button 
            onClick={() => setActiveTab("connect")}
            style={{
              background: activeTab === "connect" ? "rgba(255,255,255,0.1)" : "transparent",
              border: "none",
              color: activeTab === "connect" ? "#fff" : "var(--on-dark-mute)",
              fontSize: "11px",
              padding: "4px 10px",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: 500,
              fontFamily: "var(--font-sans)",
              transition: "all 0.15s"
            }}
          >
            1. Index Repo
          </button>
          <button 
            onClick={() => setActiveTab("run")}
            style={{
              background: activeTab === "run" ? "rgba(255,255,255,0.1)" : "transparent",
              border: "none",
              color: activeTab === "run" ? "#fff" : "var(--on-dark-mute)",
              fontSize: "11px",
              padding: "4px 10px",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: 500,
              fontFamily: "var(--font-sans)",
              transition: "all 0.15s"
            }}
          >
            2. Run Task
          </button>
        </div>
      </div>

      {/* Code body */}
      <div style={{ padding: "20px 24px", minHeight: "150px" }}>
        {activeTab === "connect" ? (
          <pre style={{ margin: 0, fontSize: 13, lineHeight: "1.95", overflowX: "auto" }}>
            <span style={{ color: "var(--on-dark-mute)" }}>{`# 1. Connect and index your repository`}</span>{"\n"}
            <span style={{ color: "#fff" }}>{`$ `}</span>
            <span style={{ color: "#a78bfa", fontWeight: "bold" }}>{`repoforge connect `}</span>
            <span style={{ color: "#60a5fa" }}>{`acme-corp/frontend`}</span>{"\n"}
            <span style={{ color: "var(--on-dark-mute)" }}>{`  → Authenticating via secure GitHub App token...`}</span>{"\n"}
            <span style={{ color: "var(--on-dark-mute)" }}>{`  → Traversing AST tree & building vector embeddings...`}</span>{"\n"}
            <span style={{ color: "#34d399", fontWeight: 600 }}>{`  ✓ Repository indexed successfully — 2,847 semantic code chunks`}</span>
          </pre>
        ) : (
          <pre style={{ margin: 0, fontSize: 13, lineHeight: "1.95", overflowX: "auto" }}>
            <span style={{ color: "var(--on-dark-mute)" }}>{`# 2. Describe the feature or fix you want`}</span>{"\n"}
            <span style={{ color: "#fff" }}>{`$ `}</span>
            <span style={{ color: "#a78bfa", fontWeight: "bold" }}>{`repoforge task `}</span>
            <span style={{ color: "#fbbf24" }}>{`"Add responsive mobile layout to dashboard sidebar"`}</span>{"\n"}
            <span style={{ color: "var(--on-dark-mute)" }}>{`  → Swarm initiated: Researcher [OK] · Planner [OK]`}</span>{"\n"}
            <span style={{ color: "var(--on-dark-mute)" }}>{`  → Coder modifying 2 files in Docker Sandbox...`}</span>{"\n"}
            <span style={{ color: "var(--on-dark-mute)" }}>{`  → Tester running linter & typecheck: 0 errors.`}</span>{"\n"}
            <span style={{ color: "#34d399", fontWeight: 600 }}>{`  ✓ Pull Request #142 opened on main branch · Ready to merge`}</span>
          </pre>
        )}
      </div>
    </div>
  );
}

/* ─── SNIPPET ──────────────────────────────────────────── */
function Snippet() {
  const [copied, setCopied] = useState(false);
  const cmd = "npx repoforge-ai@latest init";
  return (
    <button
      id="copy-snippet-btn"
      className="snippet-pill transition-all duration-200"
      style={{
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)",
        border: "1px solid var(--hairline-strong)"
      }}
      onClick={() => { navigator.clipboard.writeText(cmd); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
    >
      <span style={{ color: "var(--accent-purple)", fontWeight: 700 }}>$</span>
      <span style={{ color: "var(--ink)", fontWeight: 500 }}>{cmd}</span>
      <span style={{ color: "var(--mute)", marginLeft: 8, display: "flex", alignItems: "center" }}>
        {copied ? <Check style={{ width: 14, height: 14, color: "#16a34a" }} /> : <Copy style={{ width: 13, height: 13 }} />}
      </span>
    </button>
  );
}

/* ─── FAQ ──────────────────────────────────────────────── */
function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="faq-row" style={{ borderBottom: "1px solid var(--hairline)" }}>
      <button 
        className="faq-question" 
        style={{
          padding: "24px 0",
          transition: "color 0.15s ease"
        }}
        onClick={() => setOpen((o) => !o)}
      >
        <span style={{ fontSize: "16px", fontWeight: 600 }}>{q}</span>
        <ChevronDown
          style={{
            width: 16, height: 16, flexShrink: 0, color: "var(--mute)",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </button>
      <div style={{
        maxHeight: open ? "300px" : "0px",
        overflow: "hidden",
        transition: "max-height 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease",
        opacity: open ? 1 : 0
      }}>
        <p style={{
          fontSize: "14.5px",
          color: "var(--body-color)",
          lineHeight: "1.65",
          paddingBottom: "24px",
          margin: 0
        }}>{a}</p>
      </div>
    </div>
  );
}

/* ─── NAV ──────────────────────────────────────────────── */
function Nav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = ["Features", "Workflow", "Pricing", "FAQ"];
  return (
    <>
      <header className="site-nav" style={{ 
        backdropFilter: "blur(12px)", 
        WebkitBackdropFilter: "blur(12px)",
        background: "rgba(var(--canvas), 0.8)",
        borderBottom: "1px solid var(--hairline)",
        position: "sticky",
        top: 0,
        zIndex: 100
      }}>
        <div className="page-container-wide" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "100%", width: "100%" }}>
          <Link
            href="/"
            className="font-display"
            style={{ 
              fontWeight: 800, 
              fontSize: 16, 
              color: "var(--ink)", 
              textDecoration: "none", 
              letterSpacing: "-0.02em", 
              display: "flex",
              alignItems: "center",
              gap: 8
            }}
          >
            <div className="logo-mark" style={{ width: 24, height: 24, borderRadius: "6px" }}>
              <Sparkles style={{ width: 12, height: 12, color: "#fff" }} />
            </div>
            RepoForge AI
          </Link>

          {/* Desktop nav links */}
          <nav className="home-nav-links" style={{ gap: 32 }}>
            {links.map((l) => (
              <a key={l} href={`#${l.toLowerCase()}`} className="nav-link" style={{ fontSize: "13.5px" }}>{l}</a>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="home-nav-ctas" style={{ gap: 10 }}>
            <Link href="/login"><button className="btn btn-secondary" style={{ height: "34px", padding: "0 16px", borderRadius: "8px", fontSize: "13px" }}>Sign in</button></Link>
            <Link href="/login"><button className="btn btn-primary btn-glow" style={{ height: "34px", padding: "0 16px", borderRadius: "8px", fontSize: "13px" }}>Get started</button></Link>
          </div>

          {/* Mobile hamburger */}
          <button id="mobile-menu-btn" className="home-hamburger" style={{ borderRadius: "8px" }} onClick={() => setMobileOpen(true)}>
            <Menu style={{ width: 17, height: 17 }} />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="home-overlay" onClick={() => setMobileOpen(false)} />
          <div className="home-drawer">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
              <span className="font-display" style={{ fontWeight: 800, fontSize: 16 }}>RepoForge AI</span>
              <button
                onClick={() => setMobileOpen(false)}
                style={{ 
                  background: "var(--surface-soft)", 
                  border: "1px solid var(--hairline)", 
                  borderRadius: "50%",
                  cursor: "pointer", 
                  color: "var(--ink)", 
                  padding: 6,
                  display: "flex",
                  alignItems: "center"
                }}
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>
            {links.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="nav-link"
                style={{ display: "block", padding: "14px 0", fontSize: 15, fontWeight: 500, borderBottom: "1px solid var(--hairline)" }}
                onClick={() => setMobileOpen(false)}
              >
                {l}
              </a>
            ))}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 32 }}>
              <Link href="/login" style={{ width: "100%" }} onClick={() => setMobileOpen(false)}><button className="btn btn-secondary" style={{ width: "100%", height: "42px", borderRadius: "10px" }}>Sign in</button></Link>
              <Link href="/login" style={{ width: "100%" }} onClick={() => setMobileOpen(false)}><button className="btn btn-primary btn-glow" style={{ width: "100%", height: "42px", borderRadius: "10px" }}>Get started free</button></Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}

/* ─── DATA ─────────────────────────────────────────────── */
const FEATURES = [
  { icon: Search,    title: "Repository Intelligence",  desc: "Indexes code, docs, history & issues into vector database. Pre-ranks and retrieves exact context matching your request." },
  { icon: Shield,    title: "Isolated Docker Sandbox",  desc: "All builds, lints & tests execute in isolated Docker containers on a zero-trust network. Destroyed instantly upon completion." },
  { icon: Zap,       title: "Multi-Provider Swarm",     desc: "Configure OpenAI, Anthropic, Gemini, DeepSeek, Groq, or local Ollama. Bring your keys and switch context instantly." },
  { icon: GitBranch, title: "Intelligent Pull Requests",desc: "Builds on local branches, commits granularly, runs checks, and creates detailed, review-ready PRs on GitHub." },
  { icon: Code,      title: "AES-256-GCM Encryption",   desc: "Sensitive credentials and GitHub App access tokens are encrypted before saving, keeping your systems safe." },
  { icon: Eye,       title: "Full Auditability",        desc: "Immutable task execution logs record all agent inner thoughts, file modification events, and command runs." },
];

const STEPS = [
  { icon: Search,    n: 1, label: "Research", desc: "Maps dependencies & resolves relevant context blocks." },
  { icon: Bot,       n: 2, label: "Plan",     desc: "Details files to change and structures steps." },
  { icon: Code,      n: 3, label: "Code",     desc: "Performs modifications in a sandbox." },
  { icon: Eye,       n: 4, label: "Review",   desc: "Inspects code against standards & safety rules." },
  { icon: Shield,    n: 5, label: "Test",     desc: "Executes unit test suites, linters, & builds." },
  { icon: GitBranch, n: 6, label: "Open PR",  desc: "Creates branches, commits, & opens Pull Request." },
];

const PRICING = [
  {
    name: "Hobby", price: "$0", period: "/mo",
    desc: "Perfect for testing and side projects",
    dark: false, cta: "Get started free",
    features: ["1 repository", "10 tasks / month", "All AI providers", "Secure Sandbox", "Community support"],
  },
  {
    name: "Pro", price: "$29", period: "/mo",
    desc: "For active developers & small teams",
    dark: false, cta: "Get Pro Access",
    features: ["Unlimited repositories", "200 tasks / month", "Priority queue", "Custom sandbox limits", "Audit logs", "Email support"],
  },
  {
    name: "Max", price: "Custom", period: "",
    desc: "For high-scale teams & enterprise requirements",
    dark: true, cta: "Contact Sales",
    features: ["Unlimited tasks & repos", "Single Sign-On (SSO)", "Self-hosted Docker runners", "Enterprise-grade SLAs", "24/7 dedicated support"],
  },
];

const FAQS = [
  { q: "How does RepoForge access my codebase?",    a: "RepoForge connects via a secure, official GitHub App. You control access down to individual repositories. Permissions are scoped strictly to reading/writing code for authorized tasks." },
  { q: "Are my workspace API credentials safe?", a: "Yes. All provider keys and third-party configuration tokens are encrypted at rest with industry-standard AES-256-GCM encryption. We never log secrets, output them to streams, or display them in plain text." },
  { q: "Does the AI execute code on our hosts?",  a: "No. The agent runs commands, test suites, and edits inside ephemeral Docker sandboxes. Your host machines and development systems remain completely isolated." },
  { q: "Can the agent push directly to my production branches?",   a: "No. RepoForge is built to assist. It creates a task-specific branch, commits the files, and opens a Pull Request. It never merges or writes directly to protected production branches." },
  { q: "Which AI backends and models are supported?",  a: "We support major cloud provider models (OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter) and local models running via Ollama. You can also configure any custom OpenAI-compatible proxy endpoint." }
];

const SECURITY = [
  "AES-256-GCM Encrypted Keys",
  "Isolated Sandbox Execution",
  "Strict Row-Level Security",
  "Zero-Secret Logging Policy",
  "Scoped GitHub Permissions",
  "Full Command Audit Logs"
];

/* ─── PAGE ─────────────────────────────────────────────── */
export default function Home() {
  return (
    <div style={{ background: "var(--canvas)", color: "var(--ink)", minHeight: "100vh", position: "relative" }}>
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

      <Nav />

      {/* ─── HERO ──────────────────────────────────────── */}
      <section className="section" style={{ position: "relative", zIndex: 10, paddingBottom: 64 }}>
        <div className="page-container" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          
          {/* Badge */}
          <div className="animate-fade-up" style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
            <div className="home-badge" style={{ background: "var(--surface-soft)", border: "1px solid var(--hairline-strong)" }}>
              <Github style={{ width: 12, height: 12, marginRight: 2 }} />
              <span>Official GitHub App</span>
              <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
              <span style={{ color: "var(--accent-purple)", fontWeight: 600 }}>Free to start</span>
            </div>
          </div>

          <h1 
            className="font-display home-hero-h1 animate-fade-up" 
            style={{ 
              letterSpacing: "-0.03em",
              lineHeight: 1.15
            }}
          >
            The autonomous <span className="gradient-text">AI engineer</span> for your GitHub repositories.
          </h1>

          <p className="home-hero-sub animate-fade-up" style={{ color: "var(--body-color)" }}>
            Connect any repository, describe what you want built, and let RepoForge orchestrate planning, coding, and testing inside secure sandboxes.
          </p>

          {/* CTAs */}
          <div className="animate-fade-up" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, flexWrap: "wrap", marginBottom: 36 }}>
            <Link href="/login">
              <button id="hero-cta-btn" className="btn btn-primary btn-lg btn-glow" style={{ borderRadius: "10px" }}>
                Start free trial <ArrowRight style={{ width: 15, height: 15, marginLeft: 2 }} />
              </button>
            </Link>
            <a href="#workflow">
              <button className="btn btn-secondary btn-lg" style={{ borderRadius: "10px" }}>
                Explore agent pipeline
              </button>
            </a>
          </div>

          {/* Install snippet */}
          <div className="animate-fade-up" style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
            <Snippet />
          </div>

          {/* Interactive terminal card */}
          <div style={{ width: "100%", maxWidth: "640px" }}>
            <TerminalCard />
          </div>
        </div>
      </section>

      {/* ─── FEATURES ──────────────────────────────────── */}
      <section id="features" className="section" style={{ borderTop: "1px solid var(--hairline)", position: "relative", zIndex: 10 }}>
        <div className="page-container">
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 className="font-display home-section-heading">
              Built for production systems
            </h2>
            <p className="home-section-sub" style={{ maxWidth: "520px", margin: "0 auto" }}>
              Enterprise-grade isolation, AST repository parsing, and full audit transparency.
            </p>
          </div>

          <div className="feature-grid" style={{ boxShadow: "var(--shadow-sm)" }}>
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-cell" style={{ transition: "all 0.2s ease" }}>
                <div
                  style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: "var(--surface-soft)",
                    border: "1px solid var(--hairline)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 16,
                  }}
                >
                  <f.icon style={{ width: 16, height: 16, color: "var(--accent-purple)" }} />
                </div>
                <h3 style={{ fontSize: "14.5px", fontWeight: 700, color: "var(--ink)", marginBottom: 8, marginTop: 0 }}>{f.title}</h3>
                <p style={{ fontSize: "13px", color: "var(--body-color)", lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WORKFLOW ──────────────────────────────────── */}
      <section id="workflow" className="section" style={{ borderTop: "1px solid var(--hairline)", background: "var(--surface-soft)", position: "relative", zIndex: 10 }}>
        <div className="page-container" style={{ textAlign: "center" }}>
          <div style={{ marginBottom: 48 }}>
            <h2 className="font-display home-section-heading">Multi-Agent Swarm</h2>
            <p className="home-section-sub" style={{ maxWidth: "520px", margin: "0 auto" }}>
              Tasks are routed through a LangGraph pipeline of coordinated, single-purpose agents.
            </p>
          </div>
          
          <div className="step-grid">
            {STEPS.map((s, i) => (
              <div key={i} className="card card-hover" style={{ padding: "24px", textAlign: "left", background: "var(--canvas)", boxShadow: "var(--shadow-xs)" }}>
                <div
                  style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: "var(--surface-soft)", border: "1px solid var(--hairline)",
                    display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
                  }}
                >
                  <s.icon style={{ width: 15, height: 15, color: "var(--ink)" }} />
                </div>
                <p style={{ fontSize: 9.5, color: "var(--accent-purple)", marginBottom: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" }}>Agent 0{s.n}</p>
                <p style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)", marginBottom: 6, marginTop: 4 }}>{s.label}</p>
                <p style={{ fontSize: "12.5px", color: "var(--body-color)", lineHeight: 1.55, margin: 0 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECURITY STRIP ────────────────────────────── */}
      <section style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", padding: "28px 0", background: "var(--canvas)", zIndex: 10, position: "relative" }}>
        <div className="page-container">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px 32px" }}>
            {SECURITY.map((item) => (
              <span key={item} style={{ fontSize: 13, color: "var(--body-color)", display: "flex", alignItems: "center", gap: 8, fontWeight: 500 }}>
                <span style={{ color: "#16a34a", fontSize: 14, fontWeight: 700 }}>✓</span>
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRICING ───────────────────────────────────── */}
      <section id="pricing" className="section" style={{ position: "relative", zIndex: 10 }}>
        <div className="page-container-wide">
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 className="font-display home-section-heading">Predictable plans</h2>
            <p className="home-section-sub" style={{ maxWidth: "520px", margin: "0 auto" }}>
              Pay only for agent compute. Standard pricing is transparent.
            </p>
          </div>

          <div className="pricing-grid">
            {PRICING.map((plan, i) => (
              <div
                key={i}
                className={plan.dark ? "card-dark" : "card card-hover"}
                style={{ 
                  padding: "36px 32px", 
                  background: plan.dark ? "var(--surface-dark)" : "var(--canvas)",
                  border: plan.dark ? "1px solid rgba(255,255,255,0.15)" : "1px solid var(--hairline)",
                  boxShadow: plan.dark ? "var(--shadow-lg), var(--shadow-glow-purple)" : "var(--shadow-sm)",
                  borderRadius: "16px"
                }}
              >
                <p style={{ fontSize: 20, fontWeight: 700, color: plan.dark ? "var(--on-dark)" : "var(--ink)", margin: "0 0 6px" }}>{plan.name}</p>
                <p style={{ fontSize: "13px", color: plan.dark ? "var(--on-dark-mute)" : "var(--body-color)", margin: "0 0 24px", lineHeight: "1.5" }}>{plan.desc}</p>
                
                <p style={{ margin: "0 0 28px" }}>
                  <span style={{ fontSize: 40, fontWeight: 800, lineHeight: 1, color: plan.dark ? "var(--on-dark)" : "var(--ink)" }}>{plan.price}</span>
                  {plan.period && <span style={{ fontSize: 14, color: plan.dark ? "var(--on-dark-mute)" : "var(--body-color)", marginLeft: 4 }}>{plan.period}</span>}
                </p>

                <Link href="/login" style={{ display: "block", marginBottom: 28 }}>
                  <button className={`btn ${plan.dark ? "btn-on-dark" : "btn-primary btn-glow"}`} style={{ width: "100%", height: "42px", borderRadius: "10px", fontWeight: 600 }}>
                    {plan.cta}
                  </button>
                </Link>

                <div style={{ borderTop: `1px solid ${plan.dark ? "rgba(255,255,255,0.1)" : "var(--hairline)"}`, paddingTop: 24 }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: plan.dark ? "var(--on-dark-mute)" : "var(--mute)", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {i === 0 ? "Includes" : "Everything in Hobby, plus"}
                  </p>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
                    {plan.features.map((feat) => (
                      <li key={feat} style={{ fontSize: 13.5, color: plan.dark ? "var(--on-dark-mute)" : "var(--charcoal)", display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ color: "#16a34a", fontWeight: 700 }}>✓</span> {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ───────────────────────────────────────── */}
      <section id="faq" className="section" style={{ borderTop: "1px solid var(--hairline)", position: "relative", zIndex: 10 }}>
        <div className="page-container" style={{ maxWidth: "720px" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <h2 className="font-display home-section-heading">Frequently Asked Questions</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {FAQS.map((f, i) => <FaqRow key={i} q={f.q} a={f.a} />)}
          </div>
        </div>
      </section>

      {/* ─── CTA STRIP ─────────────────────────────────── */}
      <section className="section" style={{ borderTop: "1px solid var(--hairline)", position: "relative", zIndex: 10 }}>
        <div className="page-container">
          <div className="card-dark" style={{ 
            padding: "56px 40px", 
            textAlign: "center", 
            borderRadius: 20,
            background: "var(--surface-dark)",
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "var(--shadow-lg), var(--shadow-glow-purple)"
          }}>
            <h2 className="font-display" style={{ fontSize: 28, fontWeight: 800, color: "var(--on-dark)", margin: "0 0 12px", letterSpacing: "-0.02em" }}>
              Ready to ship faster?
            </h2>
            <p style={{ fontSize: "14.5px", color: "var(--on-dark-mute)", margin: "0 0 32px", maxWidth: "460px", marginLeft: "auto", marginRight: "auto", lineHeight: "1.6" }}>
              Connect your first repository and deploy RepoForge agents in under a minute. Start free today.
            </p>
            <Link href="/login">
              <button id="bottom-cta-btn" className="btn btn-on-dark btn-lg" style={{ borderRadius: "10px", fontWeight: 600 }}>Get started free →</button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid var(--hairline)", padding: "40px 24px", position: "relative", zIndex: 10, background: "var(--canvas)" }}>
        <div className="page-container-wide" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className="logo-mark" style={{ width: 22, height: 22, borderRadius: "5px" }}>
              <Sparkles style={{ width: 11, height: 11, color: "#fff" }} />
            </div>
            <span className="font-display" style={{ fontSize: 14, fontWeight: 800, color: "var(--ink)", letterSpacing: "-0.01em" }}>RepoForge AI</span>
          </div>
          
          <nav style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
            {["GitHub", "Docs", "Privacy", "Terms"].map((item) => (
              <a key={item} href="#" className="nav-link" style={{ fontSize: 13, fontWeight: 500 }}>{item}</a>
            ))}
          </nav>
          <span style={{ fontSize: 13, color: "var(--mute)" }}>© 2026 RepoForge AI. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
