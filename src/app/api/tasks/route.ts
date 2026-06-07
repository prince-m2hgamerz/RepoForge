import { createClient } from "@/lib/supabase/server";
import { enqueueTask } from "@/lib/queue/client";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { repository_id, title, description, provider_id, status } = await req.json();

  const { data: task, error } = await supabase
    .from("tasks")
    .insert({
      repository_id,
      user_id: user.id,
      provider_id: provider_id ?? null,
      title: title || "New Task",
      description: description || null,
      status: status ?? "queued",
      logs: [],
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Only enqueue immediately if not idle (idle = waiting for chat prompt)
  if (task.status !== "idle" && description) {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    fetch(`${baseUrl}/api/tasks/${task.id}/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider_id }),
    }).catch((err) => console.error("Failed to trigger task run:", err));
  }

  return NextResponse.json(task);
}

export async function GET(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { searchParams } = new URL(req.url);
  const repoId = searchParams.get("repoId");

  let query = supabase
    .from("tasks")
    .select("*, repositories(full_name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (repoId) query = query.eq("repository_id", repoId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data ?? []);
}
