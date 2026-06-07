import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getInstallationOctokit } from "@/lib/github/app";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  // Auth check via cookie-based client
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { installation_id } = await req.json();

  if (!installation_id) {
    return NextResponse.json({ error: "installation_id is required" }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.workspace_id) {
    return NextResponse.json({ error: "No workspace found for user" }, { status: 400 });
  }

  const workspaceId = profile.workspace_id;

  // Use service client for all writes — bypasses RLS
  const serviceSupabase = createServiceClient();

  try {
    const octokit = await getInstallationOctokit(Number(installation_id));

    // Get installation metadata
    const { data: installData } = await octokit.rest.apps.getInstallation({
      installation_id: Number(installation_id),
    });

    // Upsert installation record scoped to this workspace
    const { data: installation, error: installError } = await serviceSupabase
      .from("github_installations")
      .upsert(
        {
          workspace_id: workspaceId,
          installation_id: Number(installation_id),
          account_login: (installData.account as any)?.login ?? "",
          account_type: (installData.account as any)?.type ?? "User",
        },
        { onConflict: "installation_id" }
      )
      .select("id")
      .single();

    if (installError) {
      console.error("Installation upsert error:", installError);
      return NextResponse.json({ error: installError.message }, { status: 500 });
    }

    // Fetch all accessible repos for this installation
    const { data: reposData } = await octokit.rest.apps.listReposAccessibleToInstallation({
      per_page: 100,
    });

    if (!(reposData as any)?.repositories?.length) {
      return NextResponse.json({ synced: 0, message: "No repositories accessible to this installation" });
    }

    const repoList = (reposData as any).repositories;

    const repoInserts = repoList.map((r: any) => ({
      workspace_id: workspaceId,
      installation_id: installation!.id,
      github_repo_id: r.id,
      full_name: r.full_name,
      description: r.description ?? null,
      default_branch: r.default_branch ?? "main",
      is_private: r.private,
      indexing_status: "pending",
      metadata: {},
    }));

    // Fixed: use composite conflict key
    const { error } = await serviceSupabase
      .from("repositories")
      .upsert(repoInserts, { onConflict: "github_repo_id,workspace_id" });

    if (error) {
      console.error("Repo upsert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    console.log(`✓ Synced ${repoList.length} repos for installation ${installation_id}`);
    return NextResponse.json({ synced: repoList.length });
  } catch (err: any) {
    console.error("Sync error:", err?.message);
    return NextResponse.json({ error: err?.message ?? "Sync failed" }, { status: 500 });
  }
}
