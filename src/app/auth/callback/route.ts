import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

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
    console.error("[auth-callback] Session exchange error:", error?.message);
    return NextResponse.redirect(`${baseUrl}/login?error=auth_failed`);
  }

  const user = data.user;

  // Use service client for DB writes — avoids RLS timing issues right after
  // exchangeCodeForSession where the session cookie may not yet be flushed.
  const serviceSupabase = createServiceClient();

  // Check if profile already exists
  const { data: existingProfile } = await serviceSupabase
    .from("profiles")
    .select("id, workspace_id")
    .eq("id", user.id)
    .single();

  let workspaceId: string | null = existingProfile?.workspace_id ?? null;

  if (!existingProfile || !workspaceId) {
    // Either no profile at all, or profile exists but workspace_id is null (orphan).
    const githubUsername =
      user.user_metadata?.user_name ||
      user.user_metadata?.preferred_username ||
      user.email?.split("@")[0] ||
      "user";

    if (!workspaceId) {
      // Create a new workspace
      const slug = `${githubUsername}-${Math.random().toString(36).slice(2, 8)}`;
      const { data: workspace, error: wsError } = await serviceSupabase
        .from("workspaces")
        .insert({ name: `${githubUsername}'s Workspace`, slug })
        .select("id")
        .single();

      if (wsError || !workspace) {
        console.error("[auth-callback] Workspace creation failed:", wsError?.message);
      } else {
        workspaceId = workspace.id;
      }
    }

    if (workspaceId) {
      if (!existingProfile) {
        // Insert fresh profile
        const { error: profError } = await serviceSupabase.from("profiles").insert({
          id: user.id,
          full_name: user.user_metadata?.full_name ?? githubUsername,
          avatar_url: user.user_metadata?.avatar_url ?? null,
          github_username: githubUsername,
          workspace_id: workspaceId,
        });
        if (profError) {
          console.error("[auth-callback] Profile insert error:", profError.message);
        }
      } else {
        // Repair orphaned profile — update workspace_id
        const { error: updateError } = await serviceSupabase
          .from("profiles")
          .update({ workspace_id: workspaceId })
          .eq("id", user.id);
        if (updateError) {
          console.error("[auth-callback] Profile repair error:", updateError.message);
        }
      }
    }
  }

  console.log(`[auth-callback] User ${user.id} → workspace ${workspaceId}`);

  // Auto-sync repos if a GitHub installation already exists for this workspace
  if (workspaceId) {
    try {
      const { data: installation } = await serviceSupabase
        .from("github_installations")
        .select("id, installation_id")
        .eq("workspace_id", workspaceId)
        .limit(1)
        .single();

      if (installation) {
        // Fire-and-forget sync via internal API so we don't block the redirect
        fetch(`${baseUrl}/api/github/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ installation_id: installation.installation_id }),
        }).catch((e) => console.error("[auth-callback] Background sync error:", e?.message));
      }
    } catch {
      // Non-fatal — user can sync manually
    }
  }

  return NextResponse.redirect(`${baseUrl}${next}`);
}
