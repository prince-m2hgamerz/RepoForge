import { createClient } from "@/lib/supabase/server";
import { enqueueTask } from "@/lib/queue/client";
import { NextResponse } from "next/server";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { data: repo } = await supabase
    .from("repositories")
    .select("id")
    .eq("id", id)
    .single();

  if (!repo) return new Response("Repository not found", { status: 404 });

  await supabase
    .from("repositories")
    .update({ indexing_status: "indexing" })
    .eq("id", id);

  await enqueueTask(`index-${id}`, { type: "index_repository", repoId: id });

  return NextResponse.json({ ok: true, status: "indexing" });
}
