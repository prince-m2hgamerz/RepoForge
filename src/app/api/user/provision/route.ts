import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * POST /api/user/provision
 *
 * Self-healing endpoint: ensures the authenticated user has a profile and
 * workspace. Safe to call multiple times (idempotent). Called from the
 * dashboard when the user lands with error=no_workspace.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const serviceSupabase = createServiceClient();

  // Check existing profile
  const { data: existingProfile } = await serviceSupabase
    .from("profiles")
    .select("id, workspace_id")
    .eq("id", user.id)
    .single();

  let workspaceId: string | null = existingProfile?.workspace_id ?? null;

  if (!workspaceId) {
    const githubUsername =
      user.user_metadata?.user_name ||
      user.user_metadata?.preferred_username ||
      user.email?.split("@")[0] ||
      "user";

    const slug = `${githubUsername}-${Math.random().toString(36).slice(2, 8)}`;

    const { data: workspace, error: wsError } = await serviceSupabase
      .from("workspaces")
      .insert({ name: `${githubUsername}'s Workspace`, slug })
      .select("id")
      .single();

    if (wsError || !workspace) {
      console.error("[provision] Workspace creation failed:", wsError?.message);
      return NextResponse.json(
        { error: "Failed to create workspace", detail: wsError?.message },
        { status: 500 }
      );
    }

    workspaceId = workspace.id;

    if (!existingProfile) {
      const { error: profError } = await serviceSupabase.from("profiles").insert({
        id: user.id,
        full_name: user.user_metadata?.full_name ?? githubUsername,
        avatar_url: user.user_metadata?.avatar_url ?? null,
        github_username: githubUsername,
        workspace_id: workspaceId,
      });

      if (profError) {
        console.error("[provision] Profile insert error:", profError.message);
        return NextResponse.json(
          { error: "Failed to create profile", detail: profError.message },
          { status: 500 }
        );
      }
    } else {
      // Repair orphaned profile
      const { error: updateError } = await serviceSupabase
        .from("profiles")
        .update({ workspace_id: workspaceId })
        .eq("id", user.id);

      if (updateError) {
        console.error("[provision] Profile repair error:", updateError.message);
        return NextResponse.json(
          { error: "Failed to repair profile", detail: updateError.message },
          { status: 500 }
        );
      }
    }

    console.log(`[provision] Provisioned workspace ${workspaceId} for user ${user.id}`);
  }

  return NextResponse.json({ ok: true, workspace_id: workspaceId });
}
