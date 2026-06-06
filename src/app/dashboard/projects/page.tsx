import { createClient } from "@/lib/supabase/server";
import RepoSelector from "@/components/projects/repo-selector";
import SyncReposButton from "@/components/projects/sync-repos-button";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const [{ data: repos }, { data: providers }, { data: installations }] = await Promise.all([
    supabase
      .from("repositories")
      .select("id, full_name, description, is_private, indexing_status")
      .order("created_at", { ascending: false }),
    supabase
      .from("llm_providers")
      .select("id, label, provider, model")
      .order("created_at", { ascending: false }),
    supabase
      .from("github_installations")
      .select("id, installation_id, account_login")
      .order("created_at", { ascending: false }),
  ]);

  const githubAppUrl = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "repoforge-ai"}/installations/new`;

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 className="page-heading">New Task</h1>
        <p className="page-subheading">Select a repository and AI provider, then start chatting.</p>
      </div>

      {/* Show sync button if there are installations but no repos */}
      {installations && installations.length > 0 && (!repos || repos.length === 0) && (
        <div className="list-card" style={{ padding: "20px 24px" }}>
          <p style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)", marginBottom: 6 }}>
            GitHub App installed — but no repositories synced yet
          </p>
          <p style={{ fontSize: 13, color: "var(--body-color)", marginBottom: 16 }}>
            Installation found for <strong>{installations[0].account_login}</strong>. Click below to sync your repositories.
          </p>
          <SyncReposButton installationId={installations[0].installation_id} />
        </div>
      )}

      <RepoSelector
        repos={repos ?? []}
        providers={providers ?? []}
        githubAppUrl={githubAppUrl}
        hasInstallation={(installations?.length ?? 0) > 0}
      />
    </div>
  );
}
