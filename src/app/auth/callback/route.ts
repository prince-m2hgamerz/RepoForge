import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  // Use APP_URL env if set, otherwise use the request origin (works on localhost)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || origin;

  if (!code) {
    return NextResponse.redirect(`${baseUrl}/login?error=no_code`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    console.error("Auth callback error:", error?.message);
    return NextResponse.redirect(`${baseUrl}/login?error=auth_failed`);
  }

  let workspaceId: string | null = null;

  // Check if profile already exists
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id, workspace_id")
    .eq("id", data.user.id)
    .single();

  if (!existingProfile) {
    // Build workspace name from GitHub username or email
    const githubUsername =
      data.user.user_metadata?.user_name ||
      data.user.user_metadata?.preferred_username ||
      data.user.email?.split("@")[0] ||
      "user";

    const slug = `${githubUsername}-${Math.random().toString(36).slice(2, 8)}`;

    // Create workspace
    const { data: workspace } = await supabase
      .from("workspaces")
      .insert({ name: `${githubUsername}'s Workspace`, slug })
      .select("id")
      .single();

    if (workspace) {
      workspaceId = workspace.id;
      // Create profile
      await supabase.from("profiles").insert({
        id: data.user.id,
        full_name: data.user.user_metadata?.full_name ?? githubUsername,
        avatar_url: data.user.user_metadata?.avatar_url ?? null,
        github_username: githubUsername,
        workspace_id: workspace.id,
      });
    }
  } else {
    workspaceId = existingProfile.workspace_id;
  }

  // Auto-sync repos if a GitHub installation already exists for this workspace
  if (workspaceId) {
    try {
      const { data: installation } = await supabase
        .from("github_installations")
        .select("id, installation_id")
        .eq("workspace_id", workspaceId)
        .limit(1)
        .single();

      if (installation) {
        // Fire-and-forget sync via internal API so we don't block the redirect
        const syncUrl = `${baseUrl}/api/github/sync`;
        fetch(syncUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ installation_id: installation.installation_id }),
        }).catch((e) => console.error("Background sync error:", e?.message));
      }
    } catch {
      // Non-fatal — user can sync manually
    }
  }

  return NextResponse.redirect(`${baseUrl}${next}`);
}
