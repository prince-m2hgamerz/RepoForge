-- Workspaces
create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  created_at timestamptz default now()
);

-- Users (Profiles)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  github_username text,
  workspace_id uuid references workspaces(id),
  created_at timestamptz default now()
);

-- GitHub Installations
create table github_installations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  installation_id bigint unique not null,
  account_login text not null,
  account_type text not null, -- 'User' | 'Organization'
  created_at timestamptz default now()
);

-- LLM Providers
create table llm_providers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  provider text not null,
  label text not null,
  api_key_encrypted text not null,
  model text not null,
  base_url text,
  is_default boolean default false,
  created_at timestamptz default now()
);

-- Repositories
create table repositories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  installation_id uuid references github_installations(id),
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

-- Tasks
create table tasks (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid references repositories(id) on delete cascade,
  user_id uuid references profiles(id),
  provider_id uuid references llm_providers(id),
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

-- Pull Requests
create table pull_requests (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id) on delete cascade,
  repository_id uuid references repositories(id) on delete cascade,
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

-- Audit Logs
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  user_id uuid references profiles(id),
  action text not null,
  resource_type text,
  resource_id text,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Enable RLS
alter table workspaces enable row level security;
alter table profiles enable row level security;
alter table github_installations enable row level security;
alter table llm_providers enable row level security;
alter table repositories enable row level security;
alter table tasks enable row level security;
alter table pull_requests enable row level security;
alter table audit_logs enable row level security;

-- RLS: Profiles
create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

-- RLS: Workspaces (members can access their workspace)
create policy "Workspace members can view"
  on workspaces for select
  using (id in (select workspace_id from profiles where id = auth.uid()));

-- RLS: GitHub Installations
create policy "Workspace members can manage installations"
  on github_installations for all
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));

-- RLS: LLM Providers
create policy "Workspace members can manage providers"
  on llm_providers for all
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));

-- RLS: Repositories
create policy "Workspace members can manage repositories"
  on repositories for all
  using (workspace_id in (select workspace_id from profiles where id = auth.uid()));

-- RLS: Tasks
create policy "Users can manage own tasks"
  on tasks for all using (user_id = auth.uid());

-- RLS: Pull Requests (via tasks)
create policy "Users can view PRs for their tasks"
  on pull_requests for select
  using (task_id in (select id from tasks where user_id = auth.uid()));

-- Indexes
create index idx_repositories_workspace on repositories(workspace_id);
create index idx_tasks_repository on tasks(repository_id);
create index idx_tasks_user on tasks(user_id);
create index idx_tasks_status on tasks(status);
create index idx_pull_requests_task on pull_requests(task_id);
create index idx_audit_logs_workspace on audit_logs(workspace_id);
