import { createServiceClient } from "@/lib/supabase/service";
import { runAgentSwarm } from "@/lib/agents/swarm";
import { indexRepository } from "@/lib/indexing/engine";
import { decrypt } from "@/lib/security/encryption";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const payload = await req.json();

  // Asynchronously execute the swarm/indexing process to return immediately
  (async () => {
    try {
      console.log(`[Local Swarm Execution] Starting background process for ID: ${id}`);
      if (payload.type === "index_repository") {
        const repoId = payload.repoId;
        const supabase = createServiceClient();
        const { data: repo } = await supabase
          .from("repositories")
          .select("*, github_installations(installation_id)")
          .eq("id", repoId)
          .single();

        if (!repo) {
          console.error(`Repository not found: ${repoId}`);
          return;
        }

        const installationId = (repo.github_installations as any)?.installation_id;
        await indexRepository(repoId, installationId);
      } else {
        const supabase = createServiceClient();

        // Update task status to running
        await supabase
          .from("tasks")
          .update({ status: "running" })
          .eq("id", id);

        // Retrieve task + repository + default provider
        const { data: task, error } = await supabase
          .from("tasks")
          .select("*, repositories(workspace_id, full_name, default_branch, installation_id, github_installations(installation_id)), llm_providers(provider, model, api_key_encrypted)")
          .eq("id", id)
          .single();

        if (error || !task) {
          throw new Error(`Task ${id} not found: ${error?.message}`);
        }

        const repo = task.repositories as any;
        let provider = task.llm_providers as any;

        if (!provider && repo?.workspace_id) {
          const { data: defaultProvider } = await supabase
            .from("llm_providers")
            .select("*")
            .eq("workspace_id", repo.workspace_id)
            .eq("is_default", true)
            .limit(1)
            .maybeSingle();

          provider = defaultProvider;
        }

        if (!provider) {
          throw new Error("No AI provider configured for this task");
        }

        const apiKey = provider.api_key_encrypted ? decrypt(provider.api_key_encrypted) : "";
        const installationId = repo?.github_installations?.installation_id;

        await runAgentSwarm({
          taskId: id,
          repoId: task.repository_id,
          prompt: task.description ?? task.title,
          provider: provider.provider,
          apiKey,
          model: provider.model,
          installationId: Number(installationId),
          repoFullName: repo?.full_name ?? "",
          defaultBranch: repo?.default_branch ?? "main",
        });
      }
    } catch (err: any) {
      console.error(`[Local Swarm Execution] Process failed for ID ${id}:`, err);
      if (payload.type !== "index_repository") {
        try {
          const supabase = createServiceClient();
          await supabase
            .from("tasks")
            .update({ status: "failed", updated_at: new Date().toISOString() })
            .eq("id", id);
        } catch (dbErr) {
          console.error(`[Local Swarm Execution] Failed to update task status to failed:`, dbErr);
        }
      }
    }
  })();

  return NextResponse.json({ ok: true });
}
