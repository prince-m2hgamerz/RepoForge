import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { abortTask } from "@/lib/agents/swarm";
import { NextResponse } from "next/server";
import { streamStore } from "@/lib/agents/stream-store";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Signal the running agent to stop
  const wasRunning = abortTask(id);

  // Clear any streaming text
  streamStore.clearStream(id);

  // Mark task as failed in DB so the UI updates
  const svc = createServiceClient();
  await svc.from("tasks").update({
    status: "failed",
    updated_at: new Date().toISOString(),
  }).eq("id", id);

  // Append a log entry
  const { data } = await svc.from("tasks").select("logs").eq("id", id).single();
  const logs = (data?.logs ?? []) as unknown[];
  logs.push({
    timestamp: new Date().toISOString(),
    level: "warn",
    message: "Task stopped by user.",
    agent: "System",
  });
  await svc.from("tasks").update({ logs }).eq("id", id);

  return NextResponse.json({ ok: true, wasRunning });
}
