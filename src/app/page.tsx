"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  Copy, Check, ChevronDown, ArrowRight,
  Search, Code, Shield, GitBranch, Bot, Eye,
} from "lucide-react";

/* ─── TERMINAL MOCK ───────────────────────────────────── */
function TerminalCard() {
  return (
    <div className="terminal-card font-mono" style={{ marginTop: 48 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f56", display: "inline-block" }} />
        <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#ffbd2e", display: "inline-block" }} />
        <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#27c93f", display: "inline-block" }} />
      </div>
      <pre style={{ margin: 0, fontSize: 13, lineHeight: "1.8", overflowX: "auto", color: "var(--mute)" }}>
        <span style={{ color: "var(--mute)" }}>{`# Connect your repo and index it`}</span>{"\n"}
        <span style={{ color: "var(--ink)" }}>{`$ repoforge connect acme-corp/frontend`}</span>{"\n"}
        <span style={{ color: "var(--mute)" }}>{`  ✓ 2,847 chunks indexed`}</span>{"\n\n"}
        <span style={{ color: "var(--mute)" }}>{`# Give the agent a plain-English task`}</span>{"\n"}
        <span style={{ color: "var(--ink)" }}>{`$ repoforge task "Add dark mode to dashboard"`}</span>{"\n"}
        <span style={{ color: "var(--mute)" }}>{`  → Planning...  Researching...  Coding...`}</span>{"\n"}
        <span style={{ color: "var(--mute)" }}>{`  → Reviewing... Testing...  Creating PR...`}</span>{"\n\n"}
        <span style={{ color: "#27c93f" }}>{`  ✓ PR #142 opened — ready for your review`}</span>
      </pre>
    </div>
  );
}

/* ─── INSTALL SNIPPET ─────────────────────────────────── */
function Snippet() {
  const [copied, setCopied] = useState(false);
  const cmd = "npx repoforge-ai init";
  return (
    <button
      className="snippet-pill"
      onClick={() => { navigator.clipboard.writeText(cmd); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
    >
      <span style={{ color: "var(--mute)" }}>$</span>
      <span>{cmd}</span>
      <span style={{ color: "var(--mute)", marginLeft: 4 }}>
        {copied ? <Check style={{ width: 14, height: 14 }} /> : <Copy style={{ width: 14, height: 14 }} />}
      </span>
    </button>
  );
}

/* ─── FAQ ROW ─────────────────────────────────────────── */
function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="faq-row">
      <button className="faq-question" onClick={() => setOpen(o => !o)}>
        {q}
        <ChevronDown
          style={{
            width: 18, height: 18, flexShrink: 0,
            color: "var(--mute)",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.15s",
          }}
        />
      </button>
      {open && <p className="faq-answer">{a}</p>}
    </div>
  );
}

/* ─── DATA ────────────────────────────────────────────── */
const FEATURES = [
  { title: "Repository Intelligence", desc: "Indexes source files, docs, PR history, issues, CI configs, and DB schemas into a vector store." },
  { title: "RAG Context Engine",      desc: "Only relevant chunks are sent to the model — never the whole codebase. Fast, precise, cost-efficient." },
  { title: "Isolated Sandbox",        desc: "All execution runs in ephemeral Docker containers. Zero host access. Auto-destroyed on completion." },
  { title: "7 AI Providers",          desc: "OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter, Ollama. Bring your own keys." },
  { title: "Create or Update PRs",    desc: "Finds existing open PRs on the same branch and updates them, or creates a new one." },
  { title: "AES-256-GCM Encryption",  desc: "Every API key is encrypted before storage. Never plaintext, never logged, never returned." },
];

const STEPS = [
  { icon: Search,    n: 1, label: "Research", desc: "Reads codebase, docs & PR history" },
  { icon: Bot,       n: 2, label: "Plan",     desc: "Creates step-by-step execution plan" },
  { icon: Code,      n: 3, label: "Code",     desc: "Generates & modifies source files" },
  { icon: Eye,       n: 4, label: "Review",   desc: "Validates standards & architecture" },
  { icon: Shield,    n: 5, label: "Test",     desc: "Runs tests, linters, type checks" },
  { icon: GitBranch, n: 6, label: "PR",       desc: "Creates branch, commits, opens PR" },
];

const PRICING = [
  { name: "Hobby",      price: "$0",     period: "/mo", desc: "For personal projects",           dark: false, cta: "Get started",  features: ["1 repository", "10 tasks / month", "All AI providers", "GitHub integration"] },
  { name: "Pro",        price: "$29",    period: "/mo", desc: "For professional developers",      dark: false, cta: "Get Pro",       features: ["Unlimited repositories", "200 tasks / month", "Priority queue", "Custom models", "Audit logs"] },
  { name: "Max",        price: "Custom", period: "",    desc: "For teams and enterprises",        dark: true,  cta: "Contact us",    features: ["Unlimited everything", "SSO / SAML", "On-prem deployment", "SLA guarantee", "Dedicated support"] },
];

const FAQS = [
  { q: "How does RepoForge access my code?",        a: "Via a GitHub App with scoped permissions. It only reads and writes to repositories you explicitly authorize." },
  { q: "Are my API keys safe?",                     a: "Yes. Keys are encrypted with AES-256-GCM before storage and are never logged or returned in any API response." },
  { q: "Does it execute code on your servers?",     a: "No. Every task runs inside an ephemeral Docker container with strict CPU and memory limits, destroyed after completion." },
  { q: "Which AI models are supported?",            a: "OpenAI, Anthropic, Google Gemini, Groq, DeepSeek, OpenRouter, Ollama, and any OpenAI-compatible endpoint." },
  { q: "Can I review changes before merging?",      a: "Always. The agent opens a pull request and waits for your approval. It never merges without your action." },
  { q: "What languages does it support?",           a: "TypeScript, JavaScript, Python, Go, Rust, Java, PHP, C#, C++, Ruby — any language with reasonable LLM coverage." },
];

const SECURITY = ["AES-256-GCM encrypted keys", "Isolated Docker sandboxes", "Row-level security (RLS)", "No plaintext secrets", "Full audit logging", "Rate limiting on all routes"];

/* ─── PAGE ────────────────────────────────────────────── */
export default function Home() {
  return (
    <>
      {/* ─── NAV ─────────────────────────────────────── */}
      <header className="site-nav">
        <div className="page-container-wide" style={{ display: "flex", alignItems: "center", gap: 32, height: "100%" }}>
          <Link href="/" className="font-display" style={{ fontWeight: 700, fontSize: 16, color: "var(--ink)", textDecoration: "none", marginRight: "auto" }}>
            RepoForge AI
          </Link>
          <nav style={{ display: "flex", gap: 24, alignItems: "center" }}>
            {["Features", "Workflow", "Pricing", "FAQ"].map(l => (
              <Link key={l} href={`#${l.toLowerCase()}`} className="nav-link">{l}</Link>
            ))}
          </nav>
          <div style={{ display: "flex", gap: 8 }}>
            <Link href="/login"><button className="btn btn-secondary">Sign in</button></Link>
            <Link href="/login"><button className="btn btn-primary">Get started</button></Link>
          </div>
        </div>
      </header>

      {/* ─── HERO ─────────────────────────────────────── */}
      <section className="section" style={{ textAlign: "center" }}>
        <div className="page-container">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>

            <h1
              className="font-display"
              style={{
                fontSize: "clamp(32px, 5.5vw, 52px)",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                color: "var(--ink)",
                marginBottom: 20,
              }}
            >
              The AI engineering agent<br />for your GitHub repos.
            </h1>

            <p style={{ fontSize: 17, color: "var(--body-color)", lineHeight: 1.6, maxWidth: 520, margin: "0 auto 36px" }}>
              Connect a repository. Describe what you want. RepoForge AI plans,
              codes, tests, and opens a pull request — autonomously.
            </p>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
              <Link href="/login">
                <button className="btn btn-primary btn-lg">
                  Start for free <ArrowRight style={{ width: 16, height: 16 }} />
                </button>
              </Link>
              <Link href="#workflow">
                <button className="btn btn-secondary btn-lg">See how it works</button>
              </Link>
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <Snippet />
            </div>

            <TerminalCard />

          </motion.div>
        </div>
      </section>

      {/* ─── FEATURES ─────────────────────────────────── */}
      <section id="features" className="section" style={{ borderTop: "1px solid var(--hairline)", background: "var(--surface-soft)" }}>
        <div className="page-container">
          <h2
            className="font-display"
            style={{ fontSize: 30, fontWeight: 600, textAlign: "center", marginBottom: 48, color: "var(--ink)" }}
          >
            Everything the agent knows
          </h2>
          <div className="feature-grid">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                className="feature-cell"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                viewport={{ once: true }}
              >
                <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)", marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: "var(--body-color)", lineHeight: 1.55, margin: 0 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WORKFLOW ─────────────────────────────────── */}
      <section id="workflow" className="section">
        <div className="page-container" style={{ textAlign: "center" }}>
          <h2
            className="font-display"
            style={{ fontSize: 30, fontWeight: 600, color: "var(--ink)", marginBottom: 12 }}
          >
            A six-agent pipeline
          </h2>
          <p style={{ fontSize: 15, color: "var(--body-color)", marginBottom: 48 }}>
            Each task flows through a LangGraph-orchestrated swarm of specialized agents.
          </p>
          <div className="step-grid">
            {STEPS.map((s, i) => (
              <motion.div
                key={i}
                className="card"
                style={{ padding: "20px 20px", textAlign: "left" }}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                viewport={{ once: true }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--surface-soft)", border: "1px solid var(--hairline)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                  <s.icon style={{ width: 16, height: 16, color: "var(--ink)" }} />
                </div>
                <p style={{ fontSize: 11, color: "var(--mute)", marginBottom: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>Step {s.n}</p>
                <p style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)", marginBottom: 6 }}>{s.label}</p>
                <p style={{ fontSize: 13, color: "var(--body-color)", lineHeight: 1.45, margin: 0 }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECURITY ─────────────────────────────────── */}
      <section style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--surface-soft)", padding: "40px 0" }}>
        <div className="page-container">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "14px 40px" }}>
            {SECURITY.map(item => (
              <span key={item} style={{ fontSize: 14, color: "var(--body-color)", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#27c93f", fontSize: 15 }}>✓</span>
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRICING ──────────────────────────────────── */}
      <section id="pricing" className="section">
        <div className="page-container-wide">
          <h2 className="font-display" style={{ fontSize: 30, fontWeight: 600, textAlign: "center", color: "var(--ink)", marginBottom: 12 }}>
            Pricing
          </h2>
          <p style={{ fontSize: 15, color: "var(--body-color)", textAlign: "center", marginBottom: 48 }}>
            Start free. No credit card required.
          </p>
          <div className="pricing-grid">
            {PRICING.map((plan, i) => (
              <motion.div
                key={i}
                className={plan.dark ? "card-dark" : "card"}
                style={{ padding: 32 }}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
              >
                <p style={{ fontSize: 19, fontWeight: 600, color: plan.dark ? "var(--on-dark)" : "var(--ink)", marginBottom: 4 }}>{plan.name}</p>
                <p style={{ fontSize: 13, color: plan.dark ? "var(--on-dark-mute)" : "var(--body-color)", marginBottom: 20 }}>{plan.desc}</p>
                <p style={{ marginBottom: 24 }}>
                  <span style={{ fontSize: 38, fontWeight: 700, lineHeight: 1, color: plan.dark ? "var(--on-dark)" : "var(--ink)" }}>{plan.price}</span>
                  {plan.period && <span style={{ fontSize: 14, color: plan.dark ? "var(--on-dark-mute)" : "var(--body-color)", marginLeft: 4 }}>{plan.period}</span>}
                </p>
                <Link href="/login" style={{ display: "block", marginBottom: 24 }}>
                  <button
                    className={`btn ${plan.dark ? "btn-on-dark" : "btn-primary"}`}
                    style={{ width: "100%" }}
                  >
                    {plan.cta}
                  </button>
                </Link>
                <div style={{ borderTop: `1px solid ${plan.dark ? "rgba(255,255,255,0.1)" : "var(--hairline)"}`, paddingTop: 20 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: plan.dark ? "var(--on-dark-mute)" : "var(--charcoal)", marginBottom: 12 }}>
                    {i === 0 ? "Includes:" : "Everything before, plus:"}
                  </p>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                    {plan.features.map(feat => (
                      <li key={feat} style={{ fontSize: 14, color: plan.dark ? "var(--on-dark-mute)" : "var(--charcoal)", display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ color: "#27c93f" }}>✓</span> {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ──────────────────────────────────────── */}
      <section id="faq" className="section" style={{ borderTop: "1px solid var(--hairline)", background: "var(--surface-soft)" }}>
        <div className="page-container">
          <h2 className="font-display" style={{ fontSize: 30, fontWeight: 600, textAlign: "center", color: "var(--ink)", marginBottom: 48 }}>
            Frequently asked questions
          </h2>
          {FAQS.map((f, i) => <FaqRow key={i} q={f.q} a={f.a} />)}
        </div>
      </section>

      {/* ─── CTA STRIP ────────────────────────────────── */}
      <section className="section">
        <div className="page-container">
          <motion.div
            className="card-dark"
            style={{ padding: "48px 40px", textAlign: "center" }}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2
              className="font-display"
              style={{ fontSize: 26, fontWeight: 700, color: "var(--on-dark)", marginBottom: 12 }}
            >
              Ready to ship faster?
            </h2>
            <p style={{ fontSize: 15, color: "var(--on-dark-mute)", marginBottom: 28 }}>
              Connect your first repository in under 60 seconds. No credit card required.
            </p>
            <Link href="/login">
              <button className="btn btn-on-dark btn-lg">Get started free →</button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid var(--hairline)", padding: "28px 24px" }}>
        <div className="page-container-wide" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>RepoForge AI</span>
          <nav style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {["GitHub", "Docs", "Privacy", "Terms"].map(item => (
              <Link key={item} href="#" className="nav-link" style={{ fontSize: 13 }}>{item}</Link>
            ))}
          </nav>
          <span style={{ fontSize: 12, color: "var(--mute)" }}>© 2024 RepoForge AI</span>
        </div>
      </footer>
    </>
  );
}
