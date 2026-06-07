"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus, ExternalLink, MessageSquare, Zap, Filter,
  Github, GitPullRequest, Sparkles, Clock, CheckCircle2,
  XCircle, Loader, ChevronRight,
} from "lucide-react";
import { CreateTaskForm } from "@/components/tasks/create-task-form";
import type { Task } from "@/types";

const STATUS_COLOR: Record<string, string> = {
  queued: "#71717a", running: "#3b82f6", planning: "#7c3aed",
  coding: "#fbbf24", testing: "#f97316", creating_pr: "#8b5cf6",
  waiting_approval: "#f59e0b", completed: "#22c55e", failed: "#ef4444",
};
const STATUS_LABEL: Record<string, string> = {
  queued: "Queued", running: "Running", planning: "Planning",
  coding: "Coding", testing: "Testing", creating_pr: "Creating PR",
  waiting_approval: "Awaiting Approval", completed: "Completed", failed: "Failed",
};
const STATUS_BG: Record<string, string> = {
  queued: "rgba(113,113,122,0.06)", running: "rgba(59,130,246,0.06)",
  planning: "rgba(124,58,237,0.06)", coding: "rgba(234,179,8,0.06)",
  testing: "rgba(249,115,22,0.06)", creating_pr: "rgba(139,92,246,0.06)",
  waiting_approval: "rgba(245,158,11,0.06)", completed: "rgba(34,197,94,0.06)",
  failed: "rgba(239,68,68,0.06)",
};
const FILTER_OPTIONS = [
  { key: "all",       label: "All",       icon: <Filter style={{ width: 11, height: 11 }} />       },
  { key: "running",   label: "Running",   icon: <Loader style={{ width: 11, height: 11 }} />       },
  { key: "completed", label: "Done",      icon: <CheckCircle2 style={{ width: 11, height: 11 }} /> },
  { key: "failed",    label: "Failed",    icon: <XCircle style={{ width: 11, height: 11 }} />      },
  { key: "queued",    label: "Queued",    icon: <Clock style={{ width: 11, height: 11 }} />        },
];

interface TasksClientProps {
  tasks: (Task & { repositories?: { full_name: string } })[];
  repositories: { id: string; full_name: string }[];
  providers: { id: string; label: string; provider: string; model: string }[];
}

function RelativeTime({ date }: { date: string }) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs  = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (days > 0) return <>{days}d ago</>;
  if (hrs  > 0) return <>{hrs}h ago</>;
  if (mins > 0) return <>{mins}m ago</>;
  return <>just now</>;
}

export default function TasksClient({ tasks, repositories, providers }: TasksClientProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter]         = useState<string>("all");

  const filtered = filter === "all" ? tasks : tasks.filter(t => t.status === filter);
  const activeCount    = tasks.filter(t => ["running","planning","coding","testing","creating_pr"].includes(t.status)).length;
  const completedCount = tasks.filter(t => t.status === "completed").length;

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <div>
          <h1 className="page-heading" style={{ letterSpacing: "-0.02em" }}>Tasks</h1>
          <p className="page-subheading">
            {tasks.length === 0
              ? "Submit development tasks for the AI agent."
              : `${tasks.length} task${tasks.length !== 1 ? "s" : ""} active · ${completedCount} completed`}
          </p>
        </div>
        <button
          className="btn btn-primary btn-glow"
          style={{
            height: 38, padding: "0 16px", borderRadius: 8,
            fontSize: 13, fontWeight: 600,
            display: "flex", alignItems: "center", gap: 6,
          }}
          onClick={() => setShowCreate(true)}
        >
          <Sparkles style={{ width: 13, height: 13 }} />
          New Task
        </button>
      </div>

      {/* Create form modal */}
      {showCreate && (
        <CreateTaskForm
          repositories={repositories}
          providers={providers}
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* Running indicator */}
      {activeCount > 0 && (
        <div 
          className="animate-fade-up"
          style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "11px 16px", borderRadius: 12,
            background: "rgba(59,130,246,0.05)",
            border: "1px solid rgba(59,130,246,0.15)",
          }}
        >
          <div style={{
            width: 8, height: 8, borderRadius: "50%", background: "#3b82f6",
            boxShadow: "0 0 8px rgba(59,130,246,0.8)",
            flexShrink: 0,
            animation: "status-pulse 1.5s infinite"
          }} />
          <p style={{ fontSize: 13, color: "#2563eb", fontWeight: 600, margin: 0 }}>
            {activeCount} active task{activeCount > 1 ? "s" : ""} in progress
          </p>
        </div>
      )}

      {/* Filter pills */}
      {tasks.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {FILTER_OPTIONS.map(opt => {
            const count = opt.key === "all"
              ? tasks.length
              : tasks.filter(t => t.status === opt.key).length;
            const isActive = filter === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setFilter(opt.key)}
                style={{
                  padding: "6px 14px", borderRadius: 9999,
                  fontSize: 12, fontWeight: 600,
                  border: "1px solid",
                  borderColor: isActive ? "var(--accent-purple)" : "var(--hairline-strong)",
                  background: isActive ? "rgba(124,58,237,0.06)" : "var(--canvas)",
                  color: isActive ? "var(--accent-purple)" : "var(--body-color)",
                  cursor: "pointer", transition: "all 0.12s",
                  display: "flex", alignItems: "center", gap: 6,
                }}
                className="hover:border-[--hairline-strong] hover:text-[--ink]"
              >
                <span style={{ display: "flex", alignItems: "center", opacity: 0.8 }}>
                  {opt.key === "running" && isActive ? (
                    <Loader style={{ width: 11, height: 11, animation: "spin 1.5s linear infinite" }} />
                  ) : opt.icon}
                </span>
                {opt.label}
                {count > 0 && (
                  <span style={{
                    fontSize: 10, fontWeight: 700,
                    background: isActive ? "rgba(124,58,237,0.12)" : "var(--surface-soft)",
                    color: isActive ? "var(--accent-purple)" : "var(--mute)",
                    padding: "0px 6px", borderRadius: 9999,
                  }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Tasks listing */}
      {!filtered.length ? (
        <div 
          className="animate-fade-up"
          style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", padding: "56px 24px", textAlign: "center",
            border: "1px dashed var(--hairline)", borderRadius: 14,
            background: "var(--surface-soft)",
          }}
        >
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: "var(--grad-brand)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
            boxShadow: "0 4px 14px rgba(124,58,237,0.25)",
          }}>
            {tasks.length === 0
              ? <Zap style={{ width: 18, height: 18, color: "#fff" }} />
              : <Filter style={{ width: 18, height: 18, color: "#fff" }} />}
          </div>
          <p style={{ fontSize: 14.5, fontWeight: 600, color: "var(--ink)", margin: "0 0 6px" }}>
            {tasks.length === 0 ? "No tasks submitted" : "No matching tasks"}
          </p>
          <p style={{ fontSize: 13, color: "var(--body-color)", margin: "0 0 20px" }}>
            {tasks.length === 0
              ? "Create your first AI task and watch the agents build."
              : `No tasks matched the selected filter.`}
          </p>
          {tasks.length === 0 && (
            <button
              className="btn btn-primary btn-glow"
              style={{
                height: 34, padding: "0 16px", borderRadius: 8,
                fontSize: 12.5, fontWeight: 600,
                display: "inline-flex", alignItems: "center", gap: 5,
              }}
              onClick={() => setShowCreate(true)}
            >
              <Plus style={{ width: 13, height: 13 }} />
              Create task
            </button>
          )}
        </div>
      ) : (
        <div className="list-card animate-fade-up" style={{ borderRadius: 12 }}>
          <div className="list-card-header" style={{ padding: "14px 18px", borderBottom: "1px solid var(--hairline)" }}>
            <p className="list-card-title" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em" }}>
              {filter === "all" ? "All Tasks" : `${STATUS_LABEL[filter] ?? filter} Tasks`}
            </p>
            <span style={{ fontSize: 11, color: "var(--mute)", fontWeight: 500 }}>
              {filtered.length} task{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filtered.map(task => {
            const color   = STATUS_COLOR[task.status] ?? "#71717a";
            const bg      = STATUS_BG[task.status]    ?? "rgba(113,113,122,0.06)";
            const isActive = ["running","planning","coding","testing","creating_pr"].includes(task.status);
            return (
              <div
                key={task.id}
                className="list-row task-row"
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "14px 18px",
                  borderBottom: "1px solid var(--hairline)",
                  transition: "background 0.1s",
                }}
              >
                {/* Status dot */}
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: color, flexShrink: 0,
                  boxShadow: isActive ? `0 0 8px ${color}` : "none",
                }} />

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: 13.5, fontWeight: 600, color: "var(--ink)",
                    margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {task.title}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
                    {(task.repositories as any)?.full_name && (
                      <span style={{ fontSize: 11, color: "var(--mute)", display: "flex", alignItems: "center", gap: 3.5, fontWeight: 500 }}>
                        <Github style={{ width: 10, height: 10 }} />
                        {(task.repositories as any).full_name}
                      </span>
                    )}
                    {task.token_usage && task.token_usage.total > 0 && (
                      <span style={{ fontSize: 11, color: "var(--mute)", display: "flex", alignItems: "center", gap: 3.5 }}>
                        <Zap style={{ width: 10, height: 10, color: "#fbbf24" }} />
                        {task.token_usage.total.toLocaleString()}
                      </span>
                    )}
                    {(task as any).created_at && (
                      <span style={{ fontSize: 11, color: "var(--mute)" }}>
                        <RelativeTime date={(task as any).created_at} />
                      </span>
                    )}
                  </div>
                </div>

                {/* Status pill */}
                <span style={{
                  fontSize: 10.5, fontWeight: 600, whiteSpace: "nowrap",
                  padding: "2px 8px", borderRadius: 9999,
                  color: color, background: bg,
                  border: `1px solid ${color}20`,
                  flexShrink: 0,
                }}>
                  {STATUS_LABEL[task.status] ?? task.status}
                </span>

                {/* Actions */}
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <Link href={`/dashboard/chat/${task.id}`}>
                    <button
                      title="Open chat"
                      style={{
                        width: 30, height: 30, borderRadius: 6,
                        border: "1px solid var(--hairline)", background: "var(--canvas)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", color: "var(--body-color)", transition: "all 0.12s",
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
                      <MessageSquare style={{ width: 12, height: 12 }} />
                    </button>
                  </Link>
                  {task.pr_url && (
                    <a href={task.pr_url} target="_blank" rel="noopener noreferrer">
                      <button
                        title="Open PR on GitHub"
                        style={{
                          width: 30, height: 30, borderRadius: 6,
                          border: "1px solid var(--hairline)", background: "var(--canvas)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          cursor: "pointer", color: "var(--body-color)", transition: "all 0.12s",
                        }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "#22c55e";
                          (e.currentTarget as HTMLButtonElement).style.color = "#22c55e";
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--hairline)";
                          (e.currentTarget as HTMLButtonElement).style.color = "var(--body-color)";
                        }}
                      >
                        <ExternalLink style={{ width: 12, height: 12 }} />
                      </button>
                    </a>
                  )}
                </div>

                <ChevronRight style={{ width: 13, height: 13, color: "var(--mute)", flexShrink: 0 }} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
