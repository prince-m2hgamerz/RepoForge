import { createClient } from "@/lib/supabase/server";
import { streamStore } from "@/lib/agents/stream-store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const encoder = new TextEncoder();
  let lastLogCount = 0;
  let done = false;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      const poll = async () => {
        const { data: task } = await supabase
          .from("tasks")
          .select("status, logs, pr_url, pr_number, branch_name, token_usage, cost_estimate")
          .eq("id", id)
          .single();

        if (!task) {
          send({ type: "error", message: "Task not found" });
          controller.close();
          return;
        }

        const logs = (task.logs as any[]) ?? [];
        const newLogs = logs.slice(lastLogCount);
        lastLogCount = logs.length;

        for (const log of newLogs) {
          send({ type: "log", ...log });
        }

        send({
          type: "status",
          status: task.status,
          pr_url: task.pr_url,
          pr_number: task.pr_number,
          branch_name: task.branch_name,
          token_usage: task.token_usage,
          cost_estimate: task.cost_estimate,
          agent_output: streamStore.getStream(id),
        });

        const terminal = ["completed", "failed", "waiting_approval"].includes(task.status);
        if (terminal) {
          done = true;
          send({ type: "done", status: task.status });
          controller.close();
        }
      };

      // Poll every 1.5 seconds until terminal state
      const interval = setInterval(async () => {
        if (done) { clearInterval(interval); return; }
        await poll();
      }, 1500);

      // Initial poll immediately
      await poll();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
