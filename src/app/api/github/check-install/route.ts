import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getGitHubApp } from "@/lib/github/app";
import { NextResponse } from "next/server";

/**
 * GET /api/github/check-install
 * Checks if the current user's GitHub account has any RepoForge AI installations,
 * and if so, saves them to the database. Useful when Setup URL is misconfigured.
 */
export async function GET(req: Request) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id, github_username")
    .eq("id", user.id)
    .single();

  if (!profile?.workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  const workspaceId = profile.workspace_id;
  const serviceSupabase = createServiceClient();

  try {
    const app = getGitHubApp();

    let foundCount = 0;
    const savedInstallations: number[] = [];

    // Iterate all installations of this GitHub App and find ones matching user
    for await (const { installation } of app.eachInstallation.iterator()) {
      const accountLogin = (installation.account as any)?.login ?? "";
      const accountType = (installation.account as any)?.type ?? "User";

      // Match by GitHub username or for org installs
      const githubUsername = profile.github_username ?? user.user_metadata?.user_name;
      const isMatch = accountLogin.toLowerCase() === githubUsername?.toLowerCase();

      if (!isMatch) continue;

      foundCount++;
      console.log(`[check-install] Found matching installation ${installation.id} for ${accountLogin}`);

      // Upsert this installation into DB
      const { data: saved, error: upsertError } = await serviceSupabase
        .from("github_installations")
        .upsert(
          {
            workspace_id: workspaceId,
            installation_id: installation.id,
            account_login: accountLogin,
            account_type: accountType,
          },
          { onConflict: "installation_id" }
        )
        .select("id")
        .single();

      if (upsertError) {
        console.error("[check-install] Upsert error:", upsertError.message);
        continue;
      }

      savedInstallations.push(installation.id);

      // Also sync repos for this installation
      try {
        const octokit = await app.getInstallationOctokit(installation.id);
        const { data: reposData } = await octokit.rest.apps.listReposAccessibleToInstallation({
          per_page: 100,
        });

        const repoList = (reposData as any)?.repositories ?? [];
        if (repoList.length > 0 && saved) {
          const repoInserts = repoList.map((r: any) => ({
            workspace_id: workspaceId,
            installation_id: saved.id,
            github_repo_id: r.id,
            full_name: r.full_name,
            description: r.description ?? null,
            default_branch: r.default_branch ?? "main",
            is_private: r.private,
            indexing_status: "pending",
            metadata: {},
          }));

          await serviceSupabase
            .from("repositories")
            .upsert(repoInserts, { onConflict: "github_repo_id,workspace_id" });

          console.log(`[check-install] Synced ${repoList.length} repos for installation ${installation.id}`);
        }
      } catch (repoErr: any) {
        console.error("[check-install] Repo sync error:", repoErr?.message);
      }
    }

    return NextResponse.json({
      found: foundCount,
      saved: savedInstallations,
      redirectTo: foundCount > 0 ? `${baseUrl}/dashboard/repositories?installed=true` : null,
    });
  } catch (err: any) {
    console.error("[check-install] Error:", err?.message);
    return NextResponse.json({ error: err?.message ?? "Unknown error" }, { status: 500 });
  }
}
