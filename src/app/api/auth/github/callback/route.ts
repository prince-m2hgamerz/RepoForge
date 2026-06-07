import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getInstallationOctokit } from "@/lib/github/app";

/**
 * GitHub App OAuth callback — called after installation when
 * "Request user authorization (OAuth) during installation" is enabled.
 *
 * GitHub sends: ?code=X&installation_id=Y&setup_action=install
 *
 * We:
 *  1. Exchange the code for a Supabase session (logs user in / creates account)
 *  2. Ensure a workspace + profile exist
 *  3. Upsert the installation record
 *  4. Sync repos immediately
 *  5. Redirect to /dashboard/repositories?installed=true
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || origin;

  const code = searchParams.get("code");
  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action"); // "install" | "update"

  // If there's no installation_id this is just a plain Supabase OAuth callback
  if (!installationId) {
    if (code) {
      return NextResponse.redirect(`${baseUrl}/auth/callback?code=${code}`);
    }
    return NextResponse.redirect(`${baseUrl}/dashboard`);
  }

  if (!code) {
    // Installation without OAuth code — forward to install route directly
    return NextResponse.redirect(
      `${baseUrl}/api/github/install?installation_id=${installationId}&setup_action=${setupAction ?? "install"}`
    );
  }

  // Exchange code for Supabase session
  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    console.error("[github-callback] Auth exchange error:", error?.message);
    return NextResponse.redirect(`${baseUrl}/login?error=auth_failed`);
  }

  const user = data.user;
  const serviceSupabase = createServiceClient();
  let workspaceId: string | null = null;

  // Check or create profile + workspace
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id, workspace_id")
    .eq("id", user.id)
    .single();

  if (!existingProfile) {
    const githubUsername =
      user.user_metadata?.user_name ||
      user.user_metadata?.preferred_username ||
      user.email?.split("@")[0] ||
      "user";

    const slug = `${githubUsername}-${Math.random().toString(36).slice(2, 8)}`;

    const { data: workspace } = await serviceSupabase
      .from("workspaces")
      .insert({ name: `${githubUsername}'s Workspace`, slug })
      .select("id")
      .single();

    if (workspace) {
      workspaceId = workspace.id;
      await serviceSupabase.from("profiles").insert({
        id: user.id,
        full_name: user.user_metadata?.full_name ?? githubUsername,
        avatar_url: user.user_metadata?.avatar_url ?? null,
        github_username: githubUsername,
        workspace_id: workspace.id,
      });
    }
  } else {
    workspaceId = existingProfile.workspace_id;
  }

  if (!workspaceId) {
    console.error("[github-callback] No workspace for user:", user.id);
    return NextResponse.redirect(`${baseUrl}/dashboard?error=no_workspace`);
  }

  // Save the installation
  try {
    const octokit = await getInstallationOctokit(Number(installationId));
    const { data: installData } = await octokit.rest.apps.getInstallation({
      installation_id: Number(installationId),
    });

    const accountLogin = (installData.account as any)?.login ?? "";
    const accountType = (installData.account as any)?.type ?? "User";

    console.log(`[github-callback] Saving installation ${installationId} for workspace ${workspaceId} (${accountLogin})`);

    const { data: installation, error: installError } = await serviceSupabase
      .from("github_installations")
      .upsert(
        {
          workspace_id: workspaceId,
          installation_id: Number(installationId),
          account_login: accountLogin,
          account_type: accountType,
        },
        { onConflict: "installation_id" }
      )
      .select("id")
      .single();

    if (installError) {
      console.error("[github-callback] Installation save error:", installError.message);
      return NextResponse.redirect(`${baseUrl}/dashboard/repositories?error=db_error`);
    }

    // Sync repos immediately
    try {
      const { data: reposData } = await octokit.rest.apps.listReposAccessibleToInstallation({
        per_page: 100,
      });
      const repoList = (reposData as any)?.repositories ?? [];

      if (repoList.length > 0 && installation) {
        const repoInserts = repoList.map((r: any) => ({
          workspace_id: workspaceId,
          installation_id: installation.id,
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

        console.log(`[github-callback] Synced ${repoList.length} repos for installation ${installationId}`);
      }
    } catch (repoErr: any) {
      console.error("[github-callback] Repo sync error:", repoErr?.message);
    }
  } catch (err: any) {
    console.error("[github-callback] GitHub error:", err?.message);
    return NextResponse.redirect(`${baseUrl}/dashboard/repositories?error=sync_failed`);
  }

  return NextResponse.redirect(`${baseUrl}/dashboard/repositories?installed=true`);
}
