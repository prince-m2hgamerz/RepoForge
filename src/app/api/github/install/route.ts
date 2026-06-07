import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getInstallationOctokit } from "@/lib/github/app";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action");

  // Accept both "install" and "update" actions
  if (!installationId || !["install", "update"].includes(setupAction ?? "")) {
    console.error("[install] Invalid params:", { installationId, setupAction });
    return NextResponse.redirect(`${baseUrl}/dashboard/repositories?error=invalid_installation`);
  }

  // Auth check using cookie-based client
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    // Not logged in — send to login then back here
    const returnTo = encodeURIComponent(
      `/api/github/install?installation_id=${installationId}&setup_action=${setupAction}`
    );
    return NextResponse.redirect(`${baseUrl}/login?next=${returnTo}`);
  }

  // Service client for all DB writes (bypasses RLS)
  const serviceSupabase = createServiceClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id")
    .eq("id", user.id)
    .single();

  let workspaceId: string | null = profile?.workspace_id ?? null;

  // Auto-provision workspace + profile if missing
  // (e.g. user installed GitHub App before completing OAuth login)
  if (!workspaceId) {
    console.log("[install] No workspace for user:", user.id, "— auto-provisioning");
    const githubUsername =
      user.user_metadata?.user_name ||
      user.user_metadata?.preferred_username ||
      user.email?.split("@")[0] ||
      "user";
    const slug = `${githubUsername}-${Math.random().toString(36).slice(2, 8)}`;

    const { data: newWorkspace } = await serviceSupabase
      .from("workspaces")
      .insert({ name: `${githubUsername}'s Workspace`, slug })
      .select("id")
      .single();

    if (newWorkspace) {
      workspaceId = newWorkspace.id;
      if (!profile) {
        await serviceSupabase.from("profiles").insert({
          id: user.id,
          full_name: user.user_metadata?.full_name ?? githubUsername,
          avatar_url: user.user_metadata?.avatar_url ?? null,
          github_username: githubUsername,
          workspace_id: workspaceId,
        });
      } else {
        await serviceSupabase
          .from("profiles")
          .update({ workspace_id: workspaceId })
          .eq("id", user.id);
      }
      console.log("[install] Auto-provisioned workspace:", workspaceId, "for user:", user.id);
    }

    if (!workspaceId) {
      console.error("[install] Auto-provision failed for user:", user.id);
      return NextResponse.redirect(
        `${baseUrl}/dashboard/repositories?error=no_workspace`
      );
    }
  }

  try {
    const octokit = await getInstallationOctokit(Number(installationId));

    // Get installation metadata from GitHub
    const { data: installData } = await octokit.rest.apps.getInstallation({
      installation_id: Number(installationId),
    });

    const accountLogin = (installData.account as any)?.login ?? "";
    const accountType = (installData.account as any)?.type ?? "User";

    console.log(
      `[install] Upserting installation ${installationId} for workspace ${workspaceId} (${accountLogin})`
    );

    // Upsert installation record using service client (bypasses RLS)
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

    if (installError || !installation) {
      console.error("[install] Installation upsert error:", JSON.stringify(installError));
      return NextResponse.redirect(
        `${baseUrl}/dashboard/repositories?error=db_error&msg=${encodeURIComponent(
          installError?.message ?? "upsert failed"
        )}`
      );
    }

    console.log(`[install] Installation saved: ${installation.id}`);

    // Sync all accessible repos for this installation
    let reposData: any;
    try {
      const result = await octokit.rest.apps.listReposAccessibleToInstallation({
        per_page: 100,
      });
      reposData = result.data;
    } catch (repoFetchErr: any) {
      console.error("[install] Error fetching repos:", repoFetchErr?.message);
    }

    const repoList = (reposData as any)?.repositories ?? [];

    if (repoList.length > 0) {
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

      const { error: repoError } = await serviceSupabase
        .from("repositories")
        .upsert(repoInserts, { onConflict: "github_repo_id,workspace_id" });

      if (repoError) {
        console.error("[install] Repo sync error:", JSON.stringify(repoError));
        // Don't fail — installation is saved, repos can be synced manually
      } else {
        console.log(`[install] Synced ${repoList.length} repos for installation ${installationId}`);
      }
    }
  } catch (err: any) {
    console.error("[install] GitHub installation error:", err?.message, err?.status);
    return NextResponse.redirect(
      `${baseUrl}/dashboard/repositories?error=sync_failed&msg=${encodeURIComponent(
        err?.message ?? ""
      )}`
    );
  }

  return NextResponse.redirect(`${baseUrl}/dashboard/repositories?installed=true`);
}
