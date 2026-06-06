import { Worker } from "bullmq";
import Redis from "ioredis";
import { createClient } from "@/lib/supabase/server";
import { runAgentSwarm } from "@/lib/agents/swarm";
import { indexRepository } from "@/lib/indexing/engine";
import { decrypt } from "@/lib/security/encryption";

const connection = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});

export const initWorker = () => {
  const worker = new Worker(
    "tasks",
    async (job) => {
      const { taskId, type, repoId } = job.data;

      // Indexing job
      if (type === "index_repository" && repoId) {
        const supabase = await createClient();
        const { data: repo } = await supabase
          .from("repositories")
          .select("*, github_installations(installation_id)")
          .eq("id", repoId)
          .single();

        if (!repo) throw new Error("Repository not found");

        const installationId = (repo.github_installations as any)?.installation_id;
        await indexRepository(repoId, installationId);
        return;
      }

      // Agent task job
      const supabase = await createClient();

      await supabase
        .from("tasks")
        .update({ status: "running" })
        .eq("id", taskId);

      const { data: task } = await supabase
        .from("tasks")
        .select("*, repositories(full_name, default_branch, installation_id, github_installations(installation_id)), llm_providers(provider, model, api_key_encrypted)")
        .eq("id", taskId)
        .single();

      if (!task) throw new Error(`Task ${taskId} not found`);

      const repo = task.repositories as any;
      const provider = task.llm_providers as any;

      if (!provider) throw new Error("No AI provider configured for this task");

      const apiKey = provider.api_key_encrypted ? decrypt(provider.api_key_encrypted) : "";
      const installationId = repo?.github_installations?.installation_id;

      try {
        await runAgentSwarm({
          taskId,
          repoId: task.repository_id,
          prompt: task.description ?? task.title,
          provider: provider.provider,
          apiKey,
          model: provider.model,
          installationId: Number(installationId),
          repoFullName: repo?.full_name ?? "",
          defaultBranch: repo?.default_branch ?? "main",
        });
      } catch (error: any) {
        console.error(`Task ${taskId} failed:`, error);
        await supabase
          .from("tasks")
          .update({ status: "failed", updated_at: new Date().toISOString() })
          .eq("id", taskId);
        throw error;
      }
    },
    { connection: connection as any, concurrency: 3 }
  );

  worker.on("completed", (job) => console.log(`Job ${job.id} completed`));
  worker.on("failed", (job, err) => console.error(`Job ${job?.id} failed: ${err.message}`));

  return worker;
};

// Bootstrap when run directly
if (require.main === module) {
  initWorker();
  console.log("RepoForge worker running...");
}
