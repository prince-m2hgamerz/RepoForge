"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, ExternalLink, Clock, MessageSquare } from "lucide-react";
import { CreateTaskForm } from "@/components/tasks/create-task-form";
import { useRouter } from "next/navigation";
import type { Task } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  queued: "bg-zinc-400",
  running: "bg-blue-500 animate-pulse",
  planning: "bg-blue-500 animate-pulse",
  coding: "bg-yellow-500 animate-pulse",
  testing: "bg-orange-500 animate-pulse",
  creating_pr: "bg-purple-500 animate-pulse",
  waiting_approval: "bg-amber-500",
  completed: "bg-emerald-500",
  failed: "bg-red-500",
};

const STATUS_LABELS: Record<string, string> = {
  queued: "Queued",
  running: "Running",
  planning: "Planning",
  coding: "Coding",
  testing: "Testing",
  creating_pr: "Creating PR",
  waiting_approval: "Waiting Approval",
  completed: "Completed",
  failed: "Failed",
};

interface TasksClientProps {
  tasks: (Task & { repositories?: { full_name: string } })[];
  repositories: { id: string; full_name: string }[];
  providers: { id: string; label: string; provider: string; model: string }[];
}

export default function TasksClient({ tasks, repositories, providers }: TasksClientProps) {
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-zinc-500 mt-1">AI agent tasks across your repositories.</p>
        </div>
        <Button className="gap-2" onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" /> New Task
        </Button>
      </div>

      {showCreate && (
        <CreateTaskForm
          repositories={repositories}
          providers={providers}
          onClose={() => setShowCreate(false)}
        />
      )}

      {!tasks.length ? (
        <div className="flex flex-col items-center justify-center p-16 border-2 border-dashed rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
          <Clock className="h-12 w-12 mb-4 text-zinc-400" />
          <h3 className="text-lg font-semibold mb-2">No tasks yet</h3>
          <p className="text-zinc-500 mb-6 text-sm">Create a task to have an AI agent work on your repository.</p>
          <Button className="gap-2" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" /> Create First Task
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-center gap-4 p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
              <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${STATUS_COLORS[task.status] ?? "bg-zinc-400"}`} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{task.title}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs text-zinc-500">{(task.repositories as any)?.full_name}</span>
                  {task.token_usage?.total > 0 && (
                    <span className="text-xs text-zinc-400">{task.token_usage.total.toLocaleString()} tokens</span>
                  )}
                  {task.cost_estimate > 0 && (
                    <span className="text-xs text-zinc-400">${task.cost_estimate.toFixed(4)}</span>
                  )}
                </div>
              </div>
              <span className="text-xs text-zinc-500 whitespace-nowrap">{STATUS_LABELS[task.status] ?? task.status}</span>
              <Link href={`/dashboard/chat/${task.id}`}>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MessageSquare className="h-3.5 w-3.5" />
                </Button>
              </Link>
              {task.pr_url && (
                <a href={task.pr_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
