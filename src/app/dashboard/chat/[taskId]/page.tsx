"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Send, Loader, GitPullRequest, GitBranch,
  ExternalLink, Github, Bot, User, Search, Code, Shield, Eye,
  Sparkles, Zap, FileCode, CheckCircle2, AlertCircle, Square,
  ChevronRight, Clock, X, Terminal,
} from "lucide-react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────
type MessageRole = "user" | "agent" | "log" | "system";
interface Message {
  id: string;
  role: MessageRole;
  content: string;
  agent?: string;
  level?: "info" | "warn" | "error";
}

interface FileEntry {
  path: string;
  state: "editing" | "done";
  timestamp: number;
}

interface TaskState {
  status: string;
  pr_url: string | null;
  pr_number: number | null;
  branch_name: string | null;
  token_usage: { prompt: number; completion: number; total: number } | null;
  cost_estimate: number | null;
}

// ─── Agent meta ───────────────────────────────────────────────────────────────
const AGENT_META: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  Planner:    { icon: <Sparkles style={{ width: 10, height: 10 }} />,     color: "#a78bfa", bg: "rgba(167,139,250,0.12)" },
  Researcher: { icon: <Search   style={{ width: 10, height: 10 }} />,     color: "#60a5fa", bg: "rgba(96,165,250,0.12)"  },
  Coder:      { icon: <Code     style={{ width: 10, height: 10 }} />,     color: "#fbbf24", bg: "rgba(251,191,36,0.12)"  },
  Reviewer:   { icon: <Eye      style={{ width: 10, height: 10 }} />,     color: "#34d399", bg: "rgba(52,211,153,0.12)"  },
  Tester:     { icon: <Shield   style={{ width: 10, height: 10 }} />,     color: "#f87171", bg: "rgba(248,113,113,0.12)" },
  GitHub:     { icon: <Github   style={{ width: 10, height: 10 }} />,     color: "#94a3b8", bg: "rgba(148,163,184,0.12)" },
  System:     { icon: <Terminal style={{ width: 10, height: 10 }} />,     color: "#71717a", bg: "rgba(113,113,122,0.12)" },
};

const STATUS_LABELS: Record<string, string> = {
  idle: "Ready", queued: "Queued", running: "Running",
  planning: "Planning", coding: "Coding", testing: "Testing",
  creating_pr: "Creating PR", waiting_approval: "Awaiting review",
  completed: "Completed", failed: "Failed",
};

const STATUS_COLOR: Record<string, string> = {
  idle: "#71717a", queued: "#71717a", running: "#60a5fa", planning: "#a78bfa",
  coding: "#fbbf24", testing: "#fb923c", creating_pr: "#c084fc",
  waiting_approval: "#f59e0b", completed: "#4ade80", failed: "#f87171",
};

const ACTIVE_STATUSES = new Set(["running", "planning", "coding", "testing", "creating_pr", "queued"]);

const SUGGESTIONS = [
  "Add dark mode to the dashboard",
  "Fix the authentication bug on login",
  "Add unit tests for the API routes",
  "Improve SEO meta tags",
  "Refactor the navbar component",
  "Upgrade all dependencies",
];

// ─── Syntax highlighting (token-based, no deps) ───────────────────────────────
function highlightCode(code: string, lang: string): React.ReactNode[] {
  const lines = code.split("\n");
  const kwSet = new Set([
    "import","export","from","default","const","let","var","function","async","await",
    "return","if","else","for","while","class","extends","interface","type","enum",
    "new","this","super","try","catch","throw","switch","case","break","continue",
    "typeof","instanceof","void","null","undefined","true","false","static","public",
    "private","protected","readonly","of","in","do","yield","delete","as","with",
  ]);

  return lines.map((line, li) => {
    const tokens: { text: string; cls: string }[] = [];
    let i = 0;
    while (i < line.length) {
      if (line[i] === "/" && line[i + 1] === "/") {
        tokens.push({ text: line.slice(i), cls: "c-comment" });
        break;
      }
      if (line[i] === "`" || line[i] === '"' || line[i] === "'") {
        const q = line[i];
        let j = i + 1;
        while (j < line.length && line[j] !== q) {
          if (line[j] === "\\") j++;
          j++;
        }
        tokens.push({ text: line.slice(i, j + 1), cls: "c-string" });
        i = j + 1;
        continue;
      }
      if (line[i] === "<" && /[A-Za-z/]/.test(line[i + 1] ?? "")) {
        let j = i + 1;
        while (j < line.length && line[j] !== ">" && line[j] !== " ") j++;
        tokens.push({ text: line.slice(i, j), cls: "c-tag" });
        i = j;
        continue;
      }
      if (/[0-9]/.test(line[i])) {
        let j = i;
        while (j < line.length && /[0-9._xX]/.test(line[j])) j++;
        tokens.push({ text: line.slice(i, j), cls: "c-number" });
        i = j;
        continue;
      }
      if (/[A-Za-z_$]/.test(line[i])) {
        let j = i;
        while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j++;
        const word = line.slice(i, j);
        tokens.push({
          text: word,
          cls: kwSet.has(word) ? "c-kw"
            : /^[A-Z]/.test(word) ? "c-type"
            : "c-ident",
        });
        i = j;
        continue;
      }
      tokens.push({ text: line[i], cls: "c-punct" });
      i++;
    }

    return (
      <div key={li} style={{ display: "flex", minHeight: "1.6em" }}>
        <span style={{ color: "#4b5563", minWidth: 32, paddingRight: 16, textAlign: "right", userSelect: "none", fontSize: 11 }}>
          {li + 1}
        </span>
        <span>
          {tokens.map((tok, ti) => (
            <span key={ti} className={`sh-${tok.cls}`}>{tok.text}</span>
          ))}
        </span>
      </div>
    );
  });
}

function looksLikeCode(text: string): boolean {
  const codePatterns = [
    /^(import|export|const|let|var|function|class|async|return)\b/m,
    /\{[\s\S]{10,}\}/,
    /=>/,
    /\bfunction\b.*\(/,
  ];
  return codePatterns.some(p => p.test(text));
}

let _id = 0;
const uid = () => String(++_id);

export default function ChatPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const router     = useRouter();

  const [messages, setMessages]     = useState<Message[]>([]);
  const [input, setInput]           = useState("");
  const [repoName, setRepoName]     = useState("");
  const [taskTitle, setTaskTitle]   = useState("");
  const [isRunning, setIsRunning]   = useState(false);
  const [stopping, setStopping]     = useState(false);
  const [hasPrompted, setHasPrompted] = useState(false);
  const [providers, setProviders]   = useState<any[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [fileTracker, setFileTracker] = useState<FileEntry[]>([]);
  const [showFilePanel, setShowFilePanel] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [taskState, setTaskState]   = useState<TaskState>({
    status: "idle", pr_url: null, pr_number: null,
    branch_name: null, token_usage: null, cost_estimate: null,
  });

  const bottomRef   = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const esRef       = useRef<EventSource | null>(null);

  // Resize listener
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load providers
  useEffect(() => {
    fetch("/api/providers").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setProviders(data);
    }).catch(console.error);
  }, []);

  // Load task
  useEffect(() => {
    fetch(`/api/tasks/${taskId}`).then(r => r.json()).then(task => {
      if (!task.id) return;
      setRepoName((task.repositories as any)?.full_name ?? "");
      setTaskTitle(task.title !== "New Task" ? task.title : "");
      setTaskState(prev => ({ ...prev, status: task.status }));
      const logs = (task.logs as any[]) ?? [];
      if (logs.length) {
        setMessages(logs.map((l: any) => ({
          id: uid(), role: "log" as MessageRole,
          content: l.message, agent: l.agent, level: l.level,
        })));
        hydrateFileracker(logs);
        setHasPrompted(true);
      }
      if (ACTIVE_STATUSES.has(task.status)) { setIsRunning(true); startStream(); }
    });
  }, [taskId]);

  // Auto-scroll
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, streamingText]);

  // Show file panel when files appear (desktop only)
  useEffect(() => {
    if (fileTracker.length > 0 && !isMobile) setShowFilePanel(true);
  }, [fileTracker.length, isMobile]);

  const addMsg = (m: Omit<Message, "id">) =>
    setMessages(p => [...p, { ...m, id: uid() }]);

  function hydrateFileracker(logs: any[]) {
    const tracker: FileEntry[] = [];
    for (const l of logs) {
      if (l.message?.startsWith("Editing: ")) {
        const path = l.message.replace("Editing: ", "");
        if (!tracker.find(f => f.path === path))
          tracker.push({ path, state: "editing", timestamp: Date.now() });
      }
      if (l.message?.startsWith("Edited: ")) {
        const path = l.message.replace("Edited: ", "");
        const idx = tracker.findIndex(f => f.path === path);
        if (idx >= 0) tracker[idx].state = "done";
        else tracker.push({ path, state: "done", timestamp: Date.now() });
      }
    }
    setFileTracker(tracker);
  }

  function processLogForFiles(content: string) {
    if (content.startsWith("Editing: ")) {
      const path = content.replace("Editing: ", "");
      setFileTracker(prev => {
        if (prev.find(f => f.path === path)) return prev;
        return [...prev, { path, state: "editing", timestamp: Date.now() }];
      });
    }
    if (content.startsWith("Edited: ")) {
      const path = content.replace("Edited: ", "");
      setFileTracker(prev =>
        prev.map(f => f.path === path ? { ...f, state: "done" } : f)
      );
    }
  }

  const startStream = useCallback(() => {
    esRef.current?.close();
    const es = new EventSource(`/api/tasks/${taskId}/stream`);
    esRef.current = es;
    es.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.type === "log") {
        addMsg({ role: "log", content: d.message, agent: d.agent, level: d.level });
        processLogForFiles(d.message);
      }
      if (d.type === "status") {
        setTaskState({
          status: d.status, pr_url: d.pr_url ?? null,
          pr_number: d.pr_number ?? null, branch_name: d.branch_name ?? null,
          token_usage: d.token_usage ?? null, cost_estimate: d.cost_estimate ?? null,
        });
        setStreamingText(d.agent_output ?? "");
      }
      if (d.type === "done" || d.type === "error") {
        setIsRunning(false); setStopping(false); setStreamingText(""); es.close();
      }
    };
    es.onerror = () => { es.close(); setIsRunning(false); setStopping(false); setStreamingText(""); };
  }, [taskId]);

  const submit = async () => {
    const text = input.trim();
    if (!text || isRunning) return;
    setInput(""); setHasPrompted(true); setFileTracker([]);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    addMsg({ role: "user", content: text });

    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: text.slice(0, 100), description: text }),
    });
    if (!res.ok) { addMsg({ role: "system", content: "Failed to start the agent. Please try again." }); return; }

    setTaskTitle(text.slice(0, 60)); setIsRunning(true);
    setTaskState(p => ({ ...p, status: "queued" }));
    addMsg({ role: "agent", content: `Got it. Starting the agent pipeline for:\n\n"${text}"`, agent: "Planner" });
    startStream();
  };

  const handleStop = async () => {
    if (!isRunning || stopping) return;
    setStopping(true);
    esRef?.current?.close();
    await fetch(`/api/tasks/${taskId}/stop`, { method: "POST" });
    setIsRunning(false); setStopping(false); setStreamingText("");
    setTaskState(p => ({ ...p, status: "failed" }));
    addMsg({ role: "system", content: "Task stopped by user.", level: "warn" });
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  const statusColor = STATUS_COLOR[taskState.status] ?? "#71717a";
  const isActive = ACTIVE_STATUSES.has(taskState.status);
  const doneFiles  = fileTracker.filter(f => f.state === "done").length;

  // Render Sidebar content
  const renderFileTrackerContent = () => (
    <>
      <div style={{
        padding: "12px 16px",
        borderBottom: "1px solid var(--hairline)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0,
        background: "var(--canvas)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <FileCode style={{ width: 14, height: 14, color: "var(--accent-purple)" }} />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink)", letterSpacing: "-0.01em" }}>
            Changed Files
          </span>
          <span style={{
            fontSize: 10, fontWeight: 700, padding: "1px 6px",
            borderRadius: 9999, background: "rgba(124,58,237,0.12)",
            color: "var(--accent-purple)",
          }}>
            {fileTracker.length}
          </span>
        </div>
        <button
          onClick={() => setShowFilePanel(false)}
          style={{
            width: 24, height: 24, borderRadius: "50%",
            border: "1px solid var(--hairline)", background: "var(--surface-soft)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: "var(--mute)",
          }}
        >
          <X style={{ width: 12, height: 12 }} />
        </button>
      </div>

      {/* Progress bar */}
      <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--hairline)", flexShrink: 0, background: "var(--canvas)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: "var(--mute)", fontWeight: 500 }}>Overall Progress</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: "var(--ink)" }}>
            {doneFiles}/{fileTracker.length}
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 9999, background: "var(--hairline)", overflow: "hidden" }}>
          <div style={{
            height: "100%",
            width: fileTracker.length > 0 ? `${(doneFiles / fileTracker.length) * 100}%` : "0%",
            background: "var(--grad-brand)",
            borderRadius: 9999,
            transition: "width 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          }} />
        </div>
      </div>

      {/* File list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {fileTracker.map((f, i) => {
          const ext  = f.path.split(".").pop() ?? "";
          const name = f.path.split("/").pop() ?? f.path;
          const dir  = f.path.includes("/") ? f.path.slice(0, f.path.lastIndexOf("/") + 1) : "";
          return (
            <div key={i} style={{
              display: "flex", alignItems: "flex-start", gap: 10,
              padding: "10px 16px",
              borderBottom: "1px solid var(--hairline)",
              transition: "background 0.1s",
            }}
              className="list-row"
            >
              <div style={{
                width: 22, height: 22, borderRadius: 5, flexShrink: 0, marginTop: 1,
                background: f.state === "done" ? "rgba(34,197,94,0.08)" : "rgba(251,191,36,0.08)",
                border: `1px solid ${f.state === "done" ? "rgba(34,197,94,0.25)" : "rgba(251,191,36,0.25)"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {f.state === "done"
                  ? <CheckCircle2 style={{ width: 11, height: 11, color: "#22c55e" }} />
                  : <Loader style={{ width: 11, height: 11, color: "#fbbf24", animation: "spin 1.5s linear infinite" }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink)", fontFamily: "var(--font-mono)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {name}
                  </span>
                  <span style={{
                    fontSize: 9, padding: "1px 4px", borderRadius: 3,
                    background: "var(--surface-mid)", color: "var(--body-color)",
                    fontFamily: "var(--font-mono)", fontWeight: 600,
                  }}>
                    .{ext}
                  </span>
                </div>
                {dir && (
                  <span style={{ fontSize: 10, color: "var(--mute)", fontFamily: "var(--font-mono)", display: "block", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {dir}
                  </span>
                )}
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  color: f.state === "done" ? "#22c55e" : "#fbbf24",
                  marginTop: 4, display: "block",
                }}>
                  {f.state === "done" ? "Written" : "Modifying…"}
                </span>
              </div>
            </div>
          );
        })}
        {fileTracker.length === 0 && (
          <div style={{ padding: "32px 16px", textAlign: "center" }}>
            <Clock style={{ width: 18, height: 18, color: "var(--mute)", margin: "0 auto 8px" }} />
            <p style={{ fontSize: 12, color: "var(--mute)", margin: 0 }}>
              Files will list here as the agent works.
            </p>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div style={{ display: "flex", height: "calc(100vh - 56px)", background: "var(--canvas)", overflow: "hidden", position: "relative" }}>

      {/* ── Main chat column ─────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>

        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "10px 18px",
          borderBottom: "1px solid var(--hairline)",
          background: "var(--canvas)", flexShrink: 0,
        }}>
          <button
            onClick={() => router.push("/dashboard/projects")}
            style={{
              width: 32, height: 32, borderRadius: 8,
              border: "1px solid var(--hairline)", background: "var(--canvas)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", flexShrink: 0, transition: "all 0.12s",
            }}
            className="hover:border-[--hairline-strong]"
          >
            <ArrowLeft style={{ width: 14, height: 14, color: "var(--ink)" }} />
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", margin: 0, letterSpacing: "-0.01em" }}>
                {taskTitle || "New Agent Task"}
              </p>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "2px 9px", borderRadius: 9999,
                background: `${statusColor}10`,
                fontSize: 10.5, fontWeight: 600, color: statusColor,
                border: `1px solid ${statusColor}25`,
              }}>
                <span style={{
                  width: 5, height: 5, borderRadius: "50%", background: statusColor,
                  animation: isActive ? "status-pulse 1.5s ease-in-out infinite" : "none",
                }} />
                {STATUS_LABELS[taskState.status] ?? taskState.status}
              </span>
            </div>
            {repoName && (
              <p style={{ fontSize: 11, color: "var(--body-color)", display: "flex", alignItems: "center", gap: 4, marginTop: 2, fontWeight: 500 }}>
                <Github style={{ width: 10, height: 10 }} /> {repoName}
              </p>
            )}
          </div>

          {/* File tracker toggle */}
          {fileTracker.length > 0 && (
            <button
              onClick={() => setShowFilePanel(p => !p)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "5px 12px", borderRadius: 6,
                border: "1px solid var(--hairline)", background: showFilePanel ? "var(--surface-soft)" : "var(--canvas)",
                fontSize: 11.5, fontWeight: 600, color: "var(--body-color)", cursor: "pointer",
                transition: "all 0.12s", flexShrink: 0,
              }}
              className="hover:border-[--hairline-strong]"
            >
              <FileCode style={{ width: 13, height: 13, color: "var(--accent-purple)" }} />
              <span style={{ display: isMobile ? "none" : "inline" }}>{doneFiles}/{fileTracker.length} files</span>
              <span style={{ display: isMobile ? "inline" : "none" }}>{fileTracker.length}</span>
            </button>
          )}

          {/* Token usage */}
          {taskState.token_usage && (
            <div style={{
              display: "flex", alignItems: "center", gap: 5,
              padding: "4px 10px", borderRadius: 9999,
              background: "var(--surface-soft)", border: "1px solid var(--hairline)",
              fontSize: 11, color: "var(--body-color)", flexShrink: 0, fontWeight: 500
            }}>
              <Zap style={{ width: 10, height: 10, color: "#fbbf24" }} />
              {taskState.token_usage.total.toLocaleString()}
            </div>
          )}

          {/* Stop button */}
          {isRunning && (
            <button
              onClick={handleStop}
              disabled={stopping}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "6px 12px", borderRadius: 6,
                background: stopping ? "var(--surface-soft)" : "rgba(239,68,68,0.06)",
                border: `1px solid ${stopping ? "var(--hairline)" : "rgba(239,68,68,0.2)"}`,
                color: stopping ? "var(--mute)" : "#ef4444",
                fontSize: 12, fontWeight: 700, cursor: stopping ? "not-allowed" : "pointer",
                transition: "all 0.12s", flexShrink: 0,
              }}
            >
              {stopping
                ? <Loader style={{ width: 12, height: 12, animation: "spin 1.5s linear infinite" }} />
                : <Square style={{ width: 10, height: 10 }} />}
              <span style={{ display: isMobile ? "none" : "inline" }}>{stopping ? "Stopping…" : "Stop Agent"}</span>
            </button>
          )}
        </div>

        {/* Messages */}
        <div
          className="chat-messages"
          style={{
            flex: 1, overflowY: "auto",
            padding: "24px 18px", display: "flex",
            flexDirection: "column", gap: 12,
          }}
        >
          <div style={{ maxWidth: 720, width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Empty state */}
            {!hasPrompted && (
              <div style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", padding: "60px 0", textAlign: "center", gap: 24,
                animation: "fade-up 0.35s ease both"
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: "var(--grad-brand)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 8px 24px rgba(124,58,237,0.3)",
                }}>
                  <Bot style={{ width: 24, height: 24, color: "#fff" }} />
                </div>
                <div>
                  <h2 style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22, fontWeight: 800, color: "var(--ink)",
                    marginBottom: 8, letterSpacing: "-0.02em",
                  }}>
                    How can RepoForge assist today?
                  </h2>
                  <p style={{ fontSize: 13.5, color: "var(--body-color)", lineHeight: 1.6, maxWidth: 380, margin: "0 auto" }}>
                    Select a suggestion or type a custom command. The agent pipeline will write, test, and package your code automatically.
                  </p>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", maxWidth: 520 }}>
                  {SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => setInput(s)}
                      style={{
                        padding: "6px 14px", borderRadius: 9999,
                        border: "1px solid var(--hairline-strong)",
                        background: "var(--canvas)",
                        fontSize: 12.5, color: "var(--body-color)",
                        cursor: "pointer", transition: "all 0.15s",
                        fontWeight: 500
                      }}
                      className="hover:border-[--accent-purple] hover:text-[--accent-purple]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages rendering */}
            {messages.map(msg => {
              if (msg.role === "user") return (
                <div key={msg.id} className="chat-msg-user"
                  style={{ display: "flex", justifyContent: "flex-end", gap: 10, alignItems: "flex-end" }}>
                  <div style={{
                    maxWidth: "80%", padding: "12px 16px",
                    borderRadius: "16px 16px 3px 16px",
                    background: "var(--ink)", color: "var(--canvas)",
                    fontSize: 13.5, lineHeight: 1.55, whiteSpace: "pre-wrap",
                    fontWeight: 500, boxShadow: "var(--shadow-xs)"
                  }}>
                    {msg.content}
                  </div>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%",
                    background: "var(--surface-soft)", border: "1px solid var(--hairline)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <User style={{ width: 13, height: 13, color: "var(--ink)" }} />
                  </div>
                </div>
              );

              if (msg.role === "agent") {
                const meta = msg.agent ? AGENT_META[msg.agent] : null;
                const hasCode = looksLikeCode(msg.content);
                return (
                  <div key={msg.id} className="chat-msg-agent"
                    style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: "50%",
                      background: meta?.bg ?? "var(--surface-soft)",
                      border: "1px solid var(--hairline)",
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>
                      {meta?.icon ?? <Bot style={{ width: 13, height: 13 }} />}
                    </div>
                    <div style={{
                      maxWidth: "80%", borderRadius: "16px 16px 16px 3px",
                      overflow: "hidden",
                      border: "1px solid var(--hairline)",
                      boxShadow: "var(--shadow-xs)"
                    }}>
                      {hasCode ? (
                        <div style={{
                          background: "#0d1117", fontSize: 12,
                          fontFamily: "var(--font-mono)",
                          lineHeight: 1.6, padding: "16px",
                          overflowX: "auto",
                        }}>
                          {highlightCode(msg.content, "ts")}
                        </div>
                      ) : (
                        <div style={{
                          padding: "12px 16px",
                          background: "var(--surface-soft)",
                          fontSize: 13.5, lineHeight: 1.55, whiteSpace: "pre-wrap", color: "var(--ink)",
                        }}>
                          {msg.content}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              if (msg.role === "log") {
                const isEditing = msg.content.startsWith("Editing: ");
                const isEdited  = msg.content.startsWith("Edited: ");

                if (isEditing || isEdited) {
                  const filePath = msg.content.replace(/^(Editing|Edited):\s*/, "");
                  return (
                    <div key={msg.id} className="chat-msg-log"
                      style={{
                        display: "flex", alignItems: "center", gap: 10,
                        padding: "10px 14px", borderRadius: 10,
                        background: isEdited ? "rgba(34,197,94,0.03)" : "rgba(251,191,36,0.03)",
                        border: `1px solid ${isEdited ? "rgba(34,197,94,0.15)" : "rgba(251,191,36,0.15)"}`,
                      }}
                    >
                      <div style={{
                        width: 26, height: 26, borderRadius: 6,
                        background: isEdited ? "rgba(34,197,94,0.08)" : "rgba(251,191,36,0.08)",
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      }}>
                        {isEdited
                          ? <CheckCircle2 style={{ width: 13, height: 13, color: "#22c55e" }} />
                          : <FileCode     style={{ width: 13, height: 13, color: "#fbbf24" }} />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{
                          fontSize: 9, fontWeight: 700, letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: isEdited ? "#22c55e" : "#d97706", display: "block",
                        }}>
                          {isEdited ? "File Written" : "Writing File"}
                        </span>
                        <code style={{
                          fontFamily: "var(--font-mono)", fontSize: 11.5,
                          color: "var(--ink)", display: "block",
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                          marginTop: 1
                        }}>
                          {filePath}
                        </code>
                      </div>
                      {isEditing && (
                        <Loader style={{ width: 12, height: 12, color: "#fbbf24", animation: "spin 1.5s linear infinite", flexShrink: 0 }} />
                      )}
                    </div>
                  );
                }

                const meta = msg.agent ? AGENT_META[msg.agent] : null;
                return (
                  <div key={msg.id} className="chat-msg-log"
                    style={{
                      display: "flex", alignItems: "flex-start", gap: 8,
                      padding: "8px 12px", borderRadius: 8,
                      background: msg.level === "error" ? "rgba(239,68,68,0.03)"
                        : msg.level === "warn"  ? "rgba(245,158,11,0.03)"
                        : "var(--surface-soft)",
                      border: `1px solid ${msg.level === "error" ? "rgba(239,68,68,0.15)"
                        : msg.level === "warn"  ? "rgba(245,158,11,0.15)"
                        : "var(--hairline)"}`,
                      fontFamily: "var(--font-mono)", fontSize: 11.5,
                    }}
                  >
                    {msg.agent && (
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 4,
                        padding: "2px 7px", borderRadius: 9999,
                        background: meta?.bg ?? "var(--surface-mid)",
                        color: meta?.color ?? "var(--charcoal)",
                        fontWeight: 700, flexShrink: 0, fontSize: 9.5,
                        fontFamily: "var(--font-sans)",
                        textTransform: "uppercase", letterSpacing: "0.06em",
                        whiteSpace: "nowrap", marginTop: 1,
                      }}>
                        {meta?.icon}
                        {msg.agent}
                      </span>
                    )}
                    <span style={{
                      color: msg.level === "error" ? "#ef4444"
                        : msg.level === "warn"  ? "#d97706"
                        : "var(--body-color)",
                      lineHeight: 1.5, flex: 1,
                    }}>
                      {msg.content}
                    </span>
                  </div>
                );
              }

              if (msg.role === "system") return (
                <div key={msg.id} className="chat-msg-log"
                  style={{
                    padding: "10px 14px", borderRadius: 8,
                    border: `1px solid ${msg.level === "warn" ? "rgba(245,158,11,0.2)" : "var(--hairline)"}`,
                    background: msg.level === "warn" ? "rgba(245,158,11,0.04)" : "var(--surface-soft)",
                    fontSize: 13, color: "var(--body-color)",
                    display: "flex", alignItems: "center", gap: 8,
                  }}>
                  <AlertCircle style={{ width: 14, height: 14, color: msg.level === "warn" ? "#d97706" : "var(--mute)", flexShrink: 0 }} />
                  <span>{msg.content}</span>
                </div>
              );

              return null;
            })}

            {/* PR Card */}
            {taskState.pr_url && taskState.pr_number && (
              <div className="chat-msg-agent animate-fade-up"
                style={{
                  border: "1px solid rgba(34,197,94,0.3)", borderRadius: 14,
                  background: "rgba(34,197,94,0.04)", padding: 20, maxWidth: 440,
                  boxShadow: "var(--shadow-sm)"
                }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <GitPullRequest style={{ width: 16, height: 16, color: "#22c55e" }} />
                  </div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)", margin: 0 }}>
                      Pull Request #{taskState.pr_number}
                    </p>
                    <p style={{ fontSize: 11.5, color: "var(--body-color)", margin: "2px 0 0", fontWeight: 500 }}>
                      {taskState.status === "waiting_approval" ? "Awaiting Review" : "Opened on GitHub"}
                    </p>
                  </div>
                  <span style={{
                    marginLeft: "auto", fontSize: 10, fontWeight: 700,
                    color: "#22c55e", background: "rgba(34,197,94,0.1)",
                    padding: "3px 8px", borderRadius: 9999, border: "1px solid rgba(34,197,94,0.2)",
                  }}>
                    OPEN
                  </span>
                </div>
                {taskState.branch_name && (
                  <div style={{
                    padding: "8px 12px", borderRadius: 6, marginBottom: 14,
                    background: "var(--surface-soft)", border: "1px solid var(--hairline)",
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                    <GitBranch style={{ width: 12, height: 12, color: "var(--mute)" }} />
                    <code style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--body-color)" }}>
                      {taskState.branch_name}
                    </code>
                  </div>
                )}
                <a href={taskState.pr_url} target="_blank" rel="noopener noreferrer"
                  style={{ display: "block", textDecoration: "none" }}>
                  <button style={{
                    width: "100%", height: 38, borderRadius: 8,
                    background: "#22c55e", color: "#fff",
                    fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    transition: "opacity 0.15s",
                    boxShadow: "0 4px 12px rgba(34,197,94,0.25)"
                  }}>
                    <ExternalLink style={{ width: 13, height: 13 }} />
                    Review pull request
                  </button>
                </a>
              </div>
            )}

            {/* Streaming bubble */}
            {isRunning && streamingText && (
              <div className="chat-msg-agent"
                style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.25)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2,
                }}>
                  <Sparkles style={{ width: 13, height: 13, color: "#7c3aed" }} />
                </div>
                <div style={{
                  maxWidth: "80%", borderRadius: "16px 16px 16px 3px",
                  overflow: "hidden", border: "1px solid rgba(124,58,237,0.15)",
                  boxShadow: "var(--shadow-xs)"
                }}>
                  {looksLikeCode(streamingText) ? (
                    <div style={{
                      background: "#0d1117", fontSize: 12, fontFamily: "var(--font-mono)",
                      lineHeight: 1.6, padding: "16px", overflowX: "auto",
                    }}>
                      {highlightCode(streamingText, "ts")}
                      <span style={{
                        display: "inline-block", width: 2, height: 14,
                        background: "var(--accent-purple)", marginLeft: 2, verticalAlign: "middle",
                        animation: "caret-blink 0.9s ease-in-out infinite", borderRadius: 1,
                      }} />
                    </div>
                  ) : (
                    <div style={{
                      padding: "12px 16px", background: "var(--surface-soft)",
                      fontSize: 13.5, lineHeight: 1.55, whiteSpace: "pre-wrap", color: "var(--ink)",
                    }}>
                      {streamingText}
                      <span style={{
                        display: "inline-block", width: 2, height: 14,
                        background: "var(--accent-purple)", marginLeft: 2, verticalAlign: "middle",
                        animation: "caret-blink 0.9s ease-in-out infinite", borderRadius: 1,
                      }} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Typing dots */}
            {isRunning && !streamingText && hasPrompted && (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.25)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <Sparkles style={{ width: 13, height: 13, color: "#7c3aed" }} />
                </div>
                <div style={{
                  padding: "14px 18px", borderRadius: "16px 16px 16px 3px",
                  background: "var(--surface-soft)", border: "1px solid var(--hairline)",
                  display: "flex", alignItems: "center", gap: 5,
                }}>
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Provider warning */}
        {providers.length === 0 && (
          <div style={{
            background: "rgba(245,158,11,0.05)",
            borderTop: "1px solid rgba(245,158,11,0.15)",
            padding: "10px 18px",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
            flexShrink: 0,
          }}>
            <p style={{ fontSize: 12.5, color: "#d97706", display: "flex", alignItems: "center", gap: 6, margin: 0, fontWeight: 500 }}>
              ⚠️ <span><strong>No AI provider configured.</strong> Add provider configurations in Settings to run task swarms.</span>
            </p>
            <Link href="/dashboard/providers" style={{
              fontSize: 11, fontWeight: 700, color: "#d97706",
              padding: "4px 10px", borderRadius: 6,
              border: "1px solid rgba(245,158,11,0.25)", background: "rgba(245,158,11,0.08)",
              textDecoration: "none",
            }}>
              Configure →
            </Link>
          </div>
        )}

        {/* Input bar */}
        <div className="chat-input-bar"
          style={{
            borderTop: "1px solid var(--hairline)",
            padding: "14px 18px",
            background: "var(--canvas)", flexShrink: 0,
          }}
        >
          <div style={{ maxWidth: 720, margin: "0 auto", display: "flex", gap: 10, alignItems: "flex-end" }}>
            <div
              style={{
                flex: 1,
                border: "1px solid var(--hairline)",
                borderRadius: 10, background: "var(--canvas)",
                transition: "border-color 0.15s, box-shadow 0.15s",
              }}
              onFocusCapture={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "var(--accent-purple)";
                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 0 0 3px rgba(124,58,237,0.06)";
              }}
              onBlurCapture={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "var(--hairline)";
                (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
              }}
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
                }}
                onKeyDown={onKey}
                placeholder={isRunning ? "Agent is working…" : "Ask the agent swarm to refactor, write, or fix code…"}
                disabled={isRunning}
                rows={1}
                style={{
                  width: "100%", resize: "none",
                  padding: "12px 14px",
                  border: "none", background: "transparent",
                  color: "var(--ink)",
                  fontSize: 13.5, lineHeight: 1.55, outline: "none",
                  minHeight: 42, maxHeight: 160,
                  fontFamily: "var(--font-sans)",
                  borderRadius: 10,
                  boxSizing: "border-box",
                }}
              />
            </div>
            <button
              onClick={submit}
              disabled={!input.trim() || isRunning}
              className={input.trim() && !isRunning ? "btn-glow" : ""}
              style={{
                width: 42, height: 42, borderRadius: 10,
                background: input.trim() && !isRunning ? "" : "var(--surface-soft)",
                border: "1px solid var(--hairline)",
                color: input.trim() && !isRunning ? "#fff" : "var(--mute)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: input.trim() && !isRunning ? "pointer" : "not-allowed",
                flexShrink: 0,
                transition: "all 0.15s",
                boxShadow: input.trim() && !isRunning ? "0 4px 14px rgba(124,58,237,0.3)" : "none",
              }}
            >
              {isRunning
                ? <Loader style={{ width: 15, height: 15, animation: "spin 1.5s linear infinite" }} />
                : <Send style={{ width: 14, height: 14 }} />}
            </button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "var(--mute)", marginTop: 8, fontWeight: 500 }}>
            Press Enter to submit · Shift+Enter for newline
          </p>
        </div>
      </div>

      {/* ── File tracker panel (Desktop Sidebar) ─────────────────────────────── */}
      {!isMobile && showFilePanel && (
        <div style={{
          width: 280, borderLeft: "1px solid var(--hairline)",
          background: "var(--surface-soft)", display: "flex", flexDirection: "column",
          flexShrink: 0, overflow: "hidden",
        }}
          className="animate-fade-in"
        >
          {renderFileTrackerContent()}
        </div>
      )}

      {/* ── File tracker panel (Mobile Drawer overlay) ───────────────────────── */}
      {isMobile && showFilePanel && (
        <>
          <div 
            style={{
              position: "fixed", inset: 0, zIndex: 99, background: "rgba(0,0,0,0.4)",
              backdropFilter: "blur(2px)"
            }}
            onClick={() => setShowFilePanel(false)}
          />
          <div style={{
            position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 100,
            width: 280, background: "var(--surface-soft)", display: "flex", flexDirection: "column",
            boxShadow: "-4px 0 24px rgba(0,0,0,0.15)", overflow: "hidden",
            animation: "slide-in-right 0.25s cubic-bezier(0.4, 0, 0.2, 1) both"
          }}>
            {renderFileTrackerContent()}
          </div>
        </>
      )}

      {/* Styles */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes status-pulse {
          0%, 100% { box-shadow: 0 0 0 0 currentColor; opacity: 1; }
          50%       { box-shadow: 0 0 0 5px rgba(0,0,0,0); opacity: 0.7; }
        }
        @keyframes caret-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes pulse-scale {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50%       { transform: scale(1.4); opacity: 1; }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to   { transform: translateX(0); }
        }
        .chat-msg-user, .chat-msg-agent, .chat-msg-log {
          animation: fade-up 0.2s cubic-bezier(0.4, 0, 0.2, 1) both;
        }
        .typing-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: var(--mute);
          animation: pulse-scale 1.2s ease-in-out infinite;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.15s; }
        .typing-dot:nth-child(3) { animation-delay: 0.3s; }

        /* Syntax highlight colours */
        .sh-c-kw     { color: #ff79c6; font-weight: 600; }
        .sh-c-string { color: #f1fa8c; }
        .sh-c-comment{ color: #6272a4; font-style: italic; }
        .sh-c-number { color: #bd93f9; }
        .sh-c-tag    { color: #50fa7b; }
        .sh-c-type   { color: #8be9fd; }
        .sh-c-ident  { color: #f8f8f2; }
        .sh-c-punct  { color: #ff5555; }
      `}</style>
    </div>
  );
}
