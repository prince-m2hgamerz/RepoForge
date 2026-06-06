import { getInstallationOctokit } from "@/lib/github/app";
import { createClient } from "@/lib/supabase/server";
import { chunkFile } from "./parser";
import { storeEmbeddings } from "@/lib/vector/store";
import { OpenAIEmbeddings } from "@langchain/openai";

const INDEXABLE_EXTENSIONS = [
  ".ts", ".tsx", ".js", ".jsx", ".py", ".php", ".java", ".go",
  ".rs", ".rb", ".cs", ".cpp", ".c", ".md", ".json", ".yaml",
  ".yml", ".sql", ".html", ".css",
];

const SKIP_PATHS = ["node_modules", ".next", "dist", "build", ".git", "coverage", "__pycache__"];

function shouldIndex(path: string): boolean {
  if (SKIP_PATHS.some(s => path.includes(s))) return false;
  return INDEXABLE_EXTENSIONS.some(ext => path.endsWith(ext));
}

export async function indexRepository(repoId: string, installationId: number) {
  const supabase = await createClient();

  await supabase.from("repositories").update({ indexing_status: "indexing" }).eq("id", repoId);

  try {
    const { data: repo } = await supabase.from("repositories").select("*").eq("id", repoId).single();
    if (!repo) throw new Error("Repository not found");

    const [owner, name] = repo.full_name.split("/");
    const octokit = await getInstallationOctokit(installationId);

    // Get default API key for embeddings from workspace
    const { data: providers } = await supabase
      .from("llm_providers")
      .select("api_key_encrypted, provider")
      .eq("workspace_id", repo.workspace_id)
      .eq("provider", "openai")
      .limit(1);

    const { data: tree } = await octokit.rest.git.getTree({
      owner,
      repo: name,
      tree_sha: repo.default_branch,
      recursive: "true",
    });

    const filesToIndex = (tree.tree ?? []).filter(
      (item) => item.type === "blob" && item.path && shouldIndex(item.path)
    );

    console.log(`Indexing ${filesToIndex.length} files for ${repo.full_name}`);

    // Clear old embeddings
    await supabase.from("repository_embeddings").delete().eq("repository_id", repoId);

    // Process files in batches of 10
    const batchSize = 10;
    for (let i = 0; i < filesToIndex.length; i += batchSize) {
      const batch = filesToIndex.slice(i, i + batchSize);

      await Promise.all(
        batch.map(async (file) => {
          if (!file.path || !file.sha) return;
          try {
            const { data: blob } = await octokit.rest.git.getBlob({ owner, repo: name, file_sha: file.sha });
            const content = Buffer.from(blob.content, "base64").toString("utf-8");

            // Skip binary or very large files
            if (content.length > 100_000) return;

            const chunks = chunkFile(content, 1500);
            const embeddings: { content: string; embedding: number[] }[] = [];

            // Generate embeddings if OpenAI key available
            if (providers?.[0]?.api_key_encrypted) {
              const { decrypt } = await import("@/lib/security/encryption");
              const apiKey = decrypt(providers[0].api_key_encrypted);
              const embedder = new OpenAIEmbeddings({ apiKey, modelName: "text-embedding-3-small" });

              for (const chunk of chunks) {
                const embedding = await embedder.embedQuery(chunk.content);
                embeddings.push({ content: chunk.content, embedding });
              }
            } else {
              // Store without embeddings (text-only fallback)
              chunks.forEach(c => embeddings.push({ content: c.content, embedding: [] }));
            }

            if (embeddings.length > 0) {
              await storeEmbeddings(repoId, file.path, embeddings);
            }
          } catch (err) {
            console.warn(`Skipping file ${file.path}:`, err);
          }
        })
      );
    }

    await supabase.from("repositories").update({
      indexing_status: "completed",
      last_indexed_at: new Date().toISOString(),
    }).eq("id", repoId);

    console.log(`Indexing complete for ${repo.full_name}`);
  } catch (error) {
    console.error(`Indexing failed for repo ${repoId}:`, error);
    await supabase.from("repositories").update({ indexing_status: "failed" }).eq("id", repoId);
    throw error;
  }
}
