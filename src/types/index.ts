export type TaskStatus =
  | "queued"
  | "running"
  | "planning"
  | "coding"
  | "testing"
  | "creating_pr"
  | "waiting_approval"
  | "completed"
  | "failed";

export type IndexingStatus = "pending" | "indexing" | "completed" | "failed";

export type ProviderName =
  | "openai"
  | "anthropic"
  | "gemini"
  | "openrouter"
  | "groq"
  | "deepseek"
  | "ollama";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  workspace_id: string;
  created_at: string;
}

export interface Repository {
  id: string;
  workspace_id: string;
  github_repo_id: number;
  full_name: string;
  description: string | null;
  default_branch: string;
  is_private: boolean;
  installation_id: number;
  indexing_status: IndexingStatus;
  last_indexed_at: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface LLMProvider {
  id: string;
  workspace_id: string;
  provider: ProviderName;
  label: string;
  model: string;
  is_default: boolean;
  created_at: string;
}

export interface Task {
  id: string;
  repository_id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  branch_name: string | null;
  pr_url: string | null;
  pr_number: number | null;
  provider_id: string | null;
  token_usage: { prompt: number; completion: number; total: number };
  cost_estimate: number;
  logs: TaskLog[];
  created_at: string;
  updated_at: string;
}

export interface TaskLog {
  timestamp: string;
  level: "info" | "warn" | "error";
  message: string;
  agent?: string;
}

export interface PullRequest {
  id: string;
  task_id: string;
  repository_id: string;
  github_pr_number: number;
  title: string;
  summary: string;
  files_changed: string[];
  risks: string;
  testing_performed: string;
  migration_notes: string | null;
  rollback_instructions: string | null;
  status: "open" | "merged" | "closed";
  pr_url: string;
  created_at: string;
}

export interface RepoKnowledgeGraph {
  framework: string;
  language: string;
  architecture: string;
  dependencies: string[];
  testing_framework: string | null;
  ui_library: string | null;
  has_docker: boolean;
  has_ci: boolean;
  coding_standards: string[];
}
