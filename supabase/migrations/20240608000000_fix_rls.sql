-- Fix RLS policies to work correctly on localhost
-- Drop old overly-restrictive policies first
drop policy if exists "Workspace members can manage repositories" on repositories;
drop policy if exists "Workspace members can manage installations" on github_installations;
drop policy if exists "Workspace members can manage providers" on llm_providers;
drop policy if exists "Workspace members can view" on workspaces;

-- Repositories: user can see repos in their workspace
create policy "Users can view own workspace repos"
  on repositories for select
  using (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

create policy "Users can insert repos into own workspace"
  on repositories for insert
  with check (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

create policy "Users can update own workspace repos"
  on repositories for update
  using (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

-- GitHub installations: user can manage their own
create policy "Users can manage own installations"
  on github_installations for all
  using (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

-- LLM providers: user can manage their own workspace providers
create policy "Users can manage own providers"
  on llm_providers for all
  using (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

-- Workspaces: user can see and update their own
create policy "Users can view own workspace"
  on workspaces for select
  using (
    id in (select workspace_id from profiles where id = auth.uid())
  );

create policy "Users can insert workspaces"
  on workspaces for insert
  with check (true);

-- Pull requests: users can see PRs from their tasks
drop policy if exists "Users can view PRs for their tasks" on pull_requests;
create policy "Users can manage own pull_requests"
  on pull_requests for all
  using (
    task_id in (select id from tasks where user_id = auth.uid())
  );
