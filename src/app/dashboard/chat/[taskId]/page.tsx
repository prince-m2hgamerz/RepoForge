"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Send, Loader, GitPullRequest, GitBranch,
  ExternalLink, Github, Bot, User, Search, Code, Shield, Eye,
} from "lucide-react";
import Link from "next/link";

type MessageRole = "user" | "agent" | "log" | "system";
interface Message {
  id: string;
  role: MessageRole;
  content: string;
  agent?: string;
  level?: "info" | "warn" | "error";
}

interface TaskState {
  status: string;
  pr_url: string | null;
  pr_number: number | null;
  branch_name: string | null;
  token_usage: { prompt: number; completion: number; total: number } | null;
  cost_estimate: number | null;
}

const AGENT_ICON: Record<string, React.ReactNode> = {
  Planner:    <Bot style={{ width: 12, height: 12 }} />,
  Researcher: <Search style={{ width: 12, height: 12 }} />,
  Coder:      <Code style={{ width: 12, height: 12 }} />,
  Reviewer:   <Eye style={{ width: 12, height: 12 }} />,
  Tester:     <Shield style={{ width: 12, height: 12 }} />,
  GitHub:     <Github style={{ width: 12, height: 12 }} />,
};

const STATUS_LABELS: Record<string, string> = {
  idle: "Ready", queued: "Queued", running: "Running",
  planning: "Planning…", coding: "Coding…", testing: "Testing…",
  creating_pr: "Creating PR…", waiting_approval: "Awaiting review",
  completed: "Completed", failed: "Failed",
};

const STATUS_COLOR: Record<string, string> = {
  idle: "#a3a3a3", queued: "#a3a3a3", running: "#3b82f6", planning: "#3b82f6",
  coding: "#eab308", testing: "#f97316", creating_pr: "#8b5cf6",
  waiting_approval: "#f59e0b", completed: "#22c55e", failed: "#ef4444",
};

const SUGGESTIONS = [
  "Add dark mode to the dashboard",
  "Fix the authentication bug on login",
  "Add unit tests for the API routes",
  "Improve SEO meta tags",
  "Refactor the navbar component",
  "Upgrade all dependencies",
];

let _id = 0;
const uid = () => String(++_id);

export default function ChatPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const router = useRouter();

  const [messages, setMessages]   = useState<Message[]>([]);
  const [input, setInput]         = useState("");
  const [repoName, setRepoName]   = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [hasPrompted, setHasPrompted] = useState(false);
  const [taskState, setTaskState] = useState<TaskState>({
    status: "idle", pr_url: null, pr_number: null,
    branch_name: null, token_usage: null, cost_estimate: null,
  });

  const bottomRef   = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const esRef       = useRef<EventSource | null>(null);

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
        setHasPrompted(true);
      }
      const active = ["running", "planning", "coding", "testing", "creating_pr"].includes(task.status);
      if (active) { setIsRunning(true); startStream(); }
    });
  }, [taskId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const addMsg = (m: Omit<Message, "id">) => setMessages(p => [...p, { ...m, id: uid() }]);

  const startStream = useCallback(() => {
    esRef.current?.close();
    const es = new EventSource(`/api/tasks/${taskId}/stream`);
    esRef.current = es;

    es.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.type === "log") addMsg({ role: "log", content: d.message, agent: d.agent, level: d.level });
      if (d.type === "status") setTaskState({ status: d.status, pr_url: d.pr_url ?? null, pr_number: d.pr_number ?? null, branch_name: d.branch_name ?? null, token_usage: d.token_usage ?? null, cost_estimate: d.cost_estimate ?? null });
      if (d.type === "done") { setIsRunning(false); es.close(); }
      if (d.type === "error") { setIsRunning(false); es.close(); }
    };
    es.onerror = () => { es.close(); setIsRunning(false); };
  }, [taskId]);

  const submit = async () => {
    const text = input.trim();
    if (!text || isRunning) return;
    setInput("");
    setHasPrompted(true);
    addMsg({ role: "user", content: text });

    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: text.slice(0, 100), description: text }),
    });
    if (!res.ok) { addMsg({ role: "system", content: "Failed to start the agent. Please try again." }); return; }

    setTaskTitle(text.slice(0, 60));
    setIsRunning(true);
    setTaskState(p => ({ ...p, status: "queued" }));
    addMsg({ role: "agent", content: `Got it. Starting the agent pipeline for:\n\n"${text}"` });
    startStream();
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 56px)", background: "var(--canvas)" }}>

      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "12px 24px", borderBottom: "1px solid var(--hairline)",
        background: "var(--canvas)", flexShrink: 0,
      }}>
        <button
          onClick={() => router.push("/dashboard/projects")}
          style={{ width: 32, height: 32, borderRadius: 9999, border: "1px solid var(--hairline)", background: "var(--canvas)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
        >
          <ArrowLeft style={{ width: 14, height: 14, color: "var(--ink)" }} />
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <p style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {taskTitle || "New Task"}
            </p>
            {/* Status pill */}
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              padding: "2px 10px", borderRadius: 9999,
              border: "1px solid var(--hairline)",
              fontSize: 12, color: "var(--body)", whiteSpace: "nowrap",
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_COLOR[taskState.status] ?? "#a3a3a3" }} />
              {STATUS_LABELS[taskState.status] ?? taskState.status}
            </span>
          </div>
          {repoName && (
            <p style={{ fontSize: 12, color: "var(--mute)", display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
              <Github style={{ width: 11, height: 11 }} /> {repoName}
            </p>
          )}
        </div>

        {taskState.token_usage && (
          <p style={{ fontSize: 12, color: "var(--mute)", whiteSpace: "nowrap" }}>
            {taskState.token_usage.total.toLocaleString()} tokens
          </p>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 8, maxWidth: 720, width: "100%", margin: "0 auto" }}>

        {/* Empty state */}
        {!hasPrompted && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "64px 0", textAlign: "center", gap: 20 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: "var(--surface-soft)", border: "1px solid var(--hairline)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot style={{ width: 24, height: 24, color: "var(--ink)" }} />
            </div>
            <div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600, color: "var(--ink)", marginBottom: 6 }}>
                What should I build?
              </h2>
              <p style={{ fontSize: 14, color: "var(--body)" }}>
                Describe a task and the agent will plan, code, test, and open a pull request.
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 480 }}>
              {SUGGESTIONS.map(s => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  style={{
                    padding: "6px 14px", borderRadius: 9999,
                    border: "1px solid var(--hairline)",
                    background: "var(--surface-soft)",
                    fontSize: 13, color: "var(--body)",
                    cursor: "pointer", transition: "border-color 0.1s",
                  }}
                  className="hover:border-[--hairline-strong] hover:text-[--ink]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map(msg => {
          if (msg.role === "user") return (
            <div key={msg.id} style={{ display: "flex", justifyContent: "flex-end", gap: 10, alignItems: "flex-end" }}>
              <div style={{
                maxWidth: "75%", padding: "10px 16px",
                borderRadius: "12px 12px 2px 12px",
                background: "var(--ink)", color: "var(--on-dark)",
                fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap",
              }}>{msg.content}</div>
              <div style={{ width: 30, height: 30, borderRadius: "50%", border: "1px solid var(--hairline)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <User style={{ width: 14, height: 14, color: "var(--ink)" }} />
              </div>
            </div>
          );

          if (msg.role === "agent") return (
            <div key={msg.id} style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--surface-soft)", border: "1px solid var(--hairline)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Bot style={{ width: 14, height: 14, color: "var(--ink)" }} />
              </div>
              <div style={{
                maxWidth: "75%", padding: "10px 16px",
                borderRadius: "12px 12px 12px 2px",
                background: "var(--surface-soft)", border: "1px solid var(--hairline)",
                fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap", color: "var(--ink)",
              }}>{msg.content}</div>
            </div>
          );

          if (msg.role === "log") return (
            <div
              key={msg.id}
              style={{
                display: "flex", alignItems: "flex-start", gap: 8,
                padding: "7px 12px", borderRadius: 6,
                background: msg.level === "error" ? "rgba(239,68,68,0.05)" : "var(--surface-soft)",
                border: `1px solid ${msg.level === "error" ? "rgba(239,68,68,0.2)" : "var(--hairline)"}`,
                fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--body)",
              }}
            >
              {msg.agent && (
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  color: "var(--charcoal)", fontWeight: 500, flexShrink: 0,
                  minWidth: 80,
                }}>
                  {AGENT_ICON[msg.agent]}
                  {msg.agent}
                </span>
              )}
              <span style={{ color: msg.level === "error" ? "#ef4444" : "var(--body)" }}>{msg.content}</span>
            </div>
          );

          if (msg.role === "system") return (
            <div key={msg.id} style={{
              padding: "10px 14px", borderRadius: 8,
              border: "1px solid var(--hairline)",
              background: "var(--surface-soft)",
              fontSize: 13, color: "var(--body)",
            }}>{msg.content}</div>
          );

          return null;
        })}

        {/* PR Card */}
        {taskState.pr_url && taskState.pr_number && (
          <div style={{
            border: "1px solid var(--hairline)", borderRadius: 12,
            background: "var(--canvas)", padding: 20, maxWidth: 440,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--surface-soft)", border: "1px solid var(--hairline)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <GitPullRequest style={{ width: 16, height: 16, color: "var(--ink)" }} />
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)" }}>Pull Request #{taskState.pr_number}</p>
                <p style={{ fontSize: 12, color: "var(--body)" }}>
                  {taskState.status === "waiting_approval" ? "Awaiting your review" : "Merged"}
                </p>
              </div>
              <span style={{ marginLeft: "auto", fontSize: 12, color: "#27c93f", fontWeight: 500 }}>✓ Created</span>
            </div>

            {taskState.branch_name && (
              <div style={{
                padding: "8px 12px", borderRadius: 6, marginBottom: 12,
                background: "var(--surface-soft)", border: "1px solid var(--hairline)",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                <GitBranch style={{ width: 12, height: 12, color: "var(--mute)" }} />
                <code style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--body)" }}>
                  {taskState.branch_name}
                </code>
              </div>
            )}

            <a href={taskState.pr_url} target="_blank" rel="noopener noreferrer" style={{ display: "block", textDecoration: "none" }}>
              <button style={{
                width: "100%", height: 36, borderRadius: 9999,
                background: "var(--ink)", color: "var(--on-dark)",
                fontSize: 13, fontWeight: 500, border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}>
                <ExternalLink style={{ width: 13, height: 13 }} />
                Review on GitHub
              </button>
            </a>
          </div>
        )}

        {isRunning && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--mute)", padding: "4px 0" }}>
            <Loader style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} />
            Agent working…
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ borderTop: "1px solid var(--hairline)", padding: "16px 24px", background: "var(--canvas)", flexShrink: 0 }}>
        <div style={{ maxWidth: 720, margin: "0 auto", display: "flex", gap: 8, alignItems: "flex-end" }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`; }}
            onKeyDown={onKey}
            placeholder={isRunning ? "Agent is running…" : "Describe what you want the agent to build…"}
            disabled={isRunning}
            rows={1}
            style={{
              flex: 1, resize: "none", padding: "10px 16px",
              borderRadius: 9999, border: "1px solid var(--hairline)",
              background: "var(--canvas)", color: "var(--ink)",
              fontSize: 14, lineHeight: 1.5, outline: "none",
              minHeight: 42, maxHeight: 160,
              fontFamily: "var(--font-sans)",
              transition: "border-color 0.15s",
            }}
          />
          <button
            onClick={submit}
            disabled={!input.trim() || isRunning}
            style={{
              width: 40, height: 40, borderRadius: 9999,
              background: input.trim() && !isRunning ? "var(--ink)" : "var(--surface-soft)",
              border: "1px solid var(--hairline)",
              color: input.trim() && !isRunning ? "var(--on-dark)" : "var(--mute)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: input.trim() && !isRunning ? "pointer" : "not-allowed",
              flexShrink: 0, transition: "background 0.15s",
            }}
          >
            {isRunning
              ? <Loader style={{ width: 15, height: 15, animation: "spin 1s linear infinite" }} />
              : <Send style={{ width: 15, height: 15 }} />}
          </button>
        </div>
        <p style={{ textAlign: "center", fontSize: 11, color: "var(--mute)", marginTop: 8 }}>
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
