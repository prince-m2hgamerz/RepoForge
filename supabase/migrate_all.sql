-- RepoForge AI - Consolidated Schema Setup
-- Run this in the Supabase SQL Editor to initialize/fix the database.
-- WARNING: This will drop existing public tables and start fresh.

-- 1. Clean up old tables (in dependency order)
drop table if exists audit_logs cascade;
drop table if exists pull_requests cascade;
drop table if exists tasks cascade;
drop table if exists repository_embeddings cascade;
drop table if exists repositories cascade;
drop table if exists llm_providers cascade;
drop table if exists github_installations cascade;
drop table if exists profiles cascade;
drop table if exists workspaces cascade;

-- 2. Enable extensions
create extension if not exists vector;

-- 3. Create Workspaces
create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  created_at timestamptz default now()
);

-- 4. Create Profiles (references auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  github_username text,
  workspace_id uuid references workspaces(id),
  created_at timestamptz default now()
);

-- 5. Create GitHub Installations
create table github_installations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  installation_id bigint unique not null,
  account_login text not null,
  account_type text not null, -- 'User' | 'Organization'
  created_at timestamptz default now()
);

-- 6. Create LLM Providers
create table llm_providers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  provider text not null, -- 'openai', 'anthropic', etc.
  label text not null,
  api_key_encrypted text not null,
  model text not null,
  base_url text,
  is_default boolean default false,
  created_at timestamptz default now()
);

-- 7. Create Repositories
create table repositories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  installation_id uuid references github_installations(id) on delete set null,
  github_repo_id bigint not null,
  full_name text not null,
  description text,
  default_branch text default 'main',
  is_private boolean default false,
  indexing_status text default 'pending',
  last_indexed_at timestamptz,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Composite unique constraint to prevent duplicates in a workspace
create unique index repositories_github_repo_id_workspace_idx on repositories(github_repo_id, workspace_id);

-- 8. Create Tasks
create table tasks (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid references repositories(id) on delete cascade,
  user_id uuid references profiles(id),
  provider_id uuid references llm_providers(id) on delete set null,
  workspace_id uuid references workspaces(id) on delete cascade,
  title text not null,
  description text,
  status text default 'queued',
  branch_name text,
  pr_url text,
  pr_number integer,
  token_usage jsonb default '{"prompt":0,"completion":0,"total":0}',
  cost_estimate numeric default 0,
  logs jsonb default '[]',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 9. Create Pull Requests
create table pull_requests (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id) on delete cascade,
  repository_id uuid references repositories(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete cascade,
  github_pr_number integer not null,
  title text not null,
  summary text,
  files_changed jsonb default '[]',
  risks text,
  testing_performed text,
  migration_notes text,
  rollback_instructions text,
  status text default 'open',
  pr_url text not null,
  created_at timestamptz default now()
);

-- 10. Create Audit Logs
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  action text not null,
  resource_type text,
  resource_id text,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- 11. Create Repository Embeddings for RAG
create table repository_embeddings (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid references repositories(id) on delete cascade,
  file_path text not null,
  content text not null,
  embedding vector(1536), -- OpenAI text-embedding-3-small dimensions
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- 12. Enable Row Level Security (RLS) on all tables
alter table workspaces enable row level security;
alter table profiles enable row level security;
alter table github_installations enable row level security;
alter table llm_providers enable row level security;
alter table repositories enable row level security;
alter table tasks enable row level security;
alter table pull_requests enable row level security;
alter table audit_logs enable row level security;
alter table repository_embeddings enable row level security;

-- 13. Define RLS Policies

-- Profiles: Users manage their own profile
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Workspaces: Access linked workspace
create policy "Users can view own workspace" on workspaces for select using (id in (select workspace_id from profiles where id = auth.uid()));
create policy "Users can insert workspaces" on workspaces for insert with check (true);

-- GitHub Installations
create policy "Users can select own installations" on github_installations for select
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));
create policy "Users can insert own installations" on github_installations for insert
  with check (workspace_id in (select workspace_id from profiles where id = auth.uid()));
create policy "Users can update own installations" on github_installations for update
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()))
  with check (workspace_id in (select workspace_id from profiles where id = auth.uid()));
create policy "Users can delete own installations" on github_installations for delete
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));

-- LLM Providers
create policy "Users can manage own providers" on llm_providers for all
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));

-- Repositories
create policy "Users can view own workspace repos" on repositories for select
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));
create policy "Users can insert repos into own workspace" on repositories for insert
  with check (workspace_id in (select workspace_id from profiles where id = auth.uid()));
create policy "Users can update own workspace repos" on repositories for update
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));

-- Tasks
create policy "Users can manage own tasks" on tasks for all
  using (user_id = auth.uid());

-- Pull Requests
create policy "Users can manage own pull_requests" on pull_requests for all
  using (task_id in (select id from tasks where user_id = auth.uid()));

-- Audit Logs
create policy "Workspace members can view audit logs" on audit_logs for select
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));

-- Repository Embeddings
create policy "Workspace members can manage embeddings" on repository_embeddings for all
  using (repository_id in (select id from repositories where workspace_id in (select workspace_id from profiles where id = auth.uid())));

-- 14. Performance Indexes
create index idx_repositories_workspace on repositories(workspace_id);
create index idx_tasks_repository on tasks(repository_id);
create index idx_tasks_user on tasks(user_id);
create index idx_tasks_status on tasks(status);
create index idx_pull_requests_task on pull_requests(task_id);
create index idx_audit_logs_workspace on audit_logs(workspace_id);
create index idx_repository_embeddings_cosine on repository_embeddings using ivfflat (embedding vector_cosine_ops);

-- 15. Search Helper Function (RPC)
create or replace function match_repository_code (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  repo_id uuid
)
returns table (
  id uuid,
  file_path text,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    re.id,
    re.file_path,
    re.content,
    1 - (re.embedding <=> query_embedding) as similarity
  from repository_embeddings re
  where re.repository_id = repo_id
    and 1 - (re.embedding <=> query_embedding) > match_threshold
  order by re.embedding <=> query_embedding
  limit match_count;
end;
$$;
