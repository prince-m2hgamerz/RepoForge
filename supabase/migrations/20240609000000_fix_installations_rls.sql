-- Fix: add missing with check clause for github_installations upsert (insert path)
-- The "for all" policy in the earlier migration only covers USING (select/update/delete)
-- but INSERT needs a separate WITH CHECK clause in Supabase

drop policy if exists "Users can manage own installations" on github_installations;

create policy "Users can select own installations"
  on github_installations for select
  using (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

create policy "Users can insert own installations"
  on github_installations for insert
  with check (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

create policy "Users can update own installations"
  on github_installations for update
  using (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  )
  with check (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

create policy "Users can delete own installations"
  on github_installations for delete
  using (
    workspace_id in (
      select workspace_id from profiles where id = auth.uid()
    )
  );

-- Fix repositories upsert: the unique constraint is on github_repo_id alone
-- which causes cross-workspace conflicts. Add workspace_id to the unique constraint.
-- First drop the old constraint if it exists, then add a composite one.
alter table repositories drop constraint if exists repositories_github_repo_id_key;
create unique index if not exists repositories_github_repo_id_workspace_idx
  on repositories(github_repo_id, workspace_id);

-- Fix tasks: add workspace_id column for proper workspace-scoped queries
alter table tasks add column if not exists workspace_id uuid references workspaces(id);

-- Backfill workspace_id on tasks from repositories
update tasks t
set workspace_id = r.workspace_id
from repositories r
where t.repository_id = r.id
  and t.workspace_id is null;

-- Fix pull_requests: add workspace_id for workspace-scoped queries
alter table pull_requests add column if not exists workspace_id uuid references workspaces(id);

-- Backfill workspace_id on pull_requests from tasks
update pull_requests pr
set workspace_id = t.workspace_id
from tasks t
where pr.task_id = t.id
  and pr.workspace_id is null;
