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
  workspace_id uuid references workspaces(id),
  created_at timestamptz default now()
);

-- LLM Providers
create table llm_providers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  provider text not null, -- 'openai', 'anthropic', etc.
  api_key text not null, -- Encrypted
  is_default boolean default false,
  created_at timestamptz default now()
);

-- Repositories
create table repositories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  github_repo_id bigint not null,
  full_name text not null,
  default_branch text default 'main',
  indexing_status text default 'pending',
  last_indexed_at timestamptz,
  created_at timestamptz default now()
);

-- Tasks
create table tasks (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid references repositories(id) on delete cascade,
  user_id uuid references profiles(id),
  title text not null,
  description text,
  status text default 'queued',
  branch_name text,
  pr_url text,
  token_usage jsonb default '{}',
  cost_estimate numeric default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table workspaces enable row level security;
alter table profiles enable row level security;
alter table llm_providers enable row level security;
alter table repositories enable row level security;
alter table tasks enable row level security;
