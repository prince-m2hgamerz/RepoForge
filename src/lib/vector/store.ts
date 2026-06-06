import { createClient } from "@/lib/supabase/server";

export async function storeEmbeddings(
  repoId: string,
  filePath: string,
  chunks: { content: string; embedding: number[] }[]
) {
  const supabase = await createClient();

  const data = chunks.map((chunk) => ({
    repository_id: repoId,
    file_path: filePath,
    content: chunk.content,
    embedding: chunk.embedding,
  }));

  const { error } = await supabase.from("repository_embeddings").insert(data);
  if (error) throw error;
}

export async function searchCode(
  repoId: string,
  queryEmbedding: number[],
  limit: number = 5
) {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("match_repository_code", {
    query_embedding: queryEmbedding,
    match_threshold: 0.5,
    match_count: limit,
    repo_id: repoId,
  });

  if (error) throw error;
  return data;
}
