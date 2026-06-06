import { createClient } from "@/lib/supabase/server";
import { getInstallationOctokit } from "@/lib/github/app";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action");

  // Accept both "install" and "update" actions
  if (!installationId || !["install", "update"].includes(setupAction ?? "")) {
    return NextResponse.redirect(`${baseUrl}/dashboard/projects?error=invalid_installation`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    // Not logged in — send to login then back here
    const returnTo = encodeURIComponent(`/api/github/install?installation_id=${installationId}&setup_action=${setupAction}`);
    return NextResponse.redirect(`${baseUrl}/login?next=${returnTo}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.workspace_id) {
    return NextResponse.redirect(`${baseUrl}/dashboard/projects?error=no_workspace`);
  }

  try {
    const octokit = await getInstallationOctokit(Number(installationId));

    // Get installation metadata
    const { data: installData } = await octokit.rest.apps.getInstallation({
      installation_id: Number(installationId),
    });

    // Upsert installation
    const { data: installation, error: installError } = await supabase
      .from("github_installations")
      .upsert({
        workspace_id: profile.workspace_id,
        installation_id: Number(installationId),
        account_login: (installData.account as any)?.login ?? "",
        account_type: (installData.account as any)?.type ?? "User",
      }, { onConflict: "installation_id" })
      .select("id")
      .single();

    if (installError) {
      console.error("Installation upsert error:", installError);
      return NextResponse.redirect(`${baseUrl}/dashboard/projects?error=db_error`);
    }

    // Sync all accessible repos
    const { data: reposData } = await octokit.rest.apps.listReposAccessibleToInstallation({
      per_page: 100,
    });

    if (reposData?.repositories?.length && installation) {
      const repoInserts = reposData.repositories.map((r) => ({
        workspace_id: profile.workspace_id,
        installation_id: installation.id,
        github_repo_id: r.id,
        full_name: r.full_name,
        description: r.description ?? null,
        default_branch: r.default_branch ?? "main",
        is_private: r.private,
        indexing_status: "pending",
        metadata: {},
      }));

      const { error: repoError } = await supabase
        .from("repositories")
        .upsert(repoInserts, { onConflict: "github_repo_id" });

      if (repoError) console.error("Repo sync error:", repoError);
    }

    console.log(`✓ Synced ${reposData?.repositories?.length ?? 0} repos for installation ${installationId}`);
  } catch (err: any) {
    console.error("GitHub installation error:", err?.message);
    return NextResponse.redirect(`${baseUrl}/dashboard/projects?error=sync_failed&msg=${encodeURIComponent(err?.message ?? "")}`);
  }

  return NextResponse.redirect(`${baseUrl}/dashboard/repositories?installed=true`);
}
