import { Webhooks } from "@octokit/webhooks";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-hub-signature-256");

  if (!signature) return new Response("Missing signature", { status: 400 });

  const webhooks = new Webhooks({ secret: process.env.GITHUB_WEBHOOK_SECRET! });

  try {
    await webhooks.verify(body, signature);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const payload = JSON.parse(body);
  const event = req.headers.get("x-github-event");
  const supabase = await createClient();

  if (event === "installation" && payload.action === "created") {
    await supabase.from("github_installations").upsert({
      installation_id: payload.installation.id,
      account_login: payload.installation.account.login,
      account_type: payload.installation.account.type,
    }, { onConflict: "installation_id" });
  }

  if (event === "installation" && payload.action === "deleted") {
    await supabase
      .from("github_installations")
      .delete()
      .eq("installation_id", payload.installation.id);
  }

  if (event === "pull_request") {
    const prNumber = payload.pull_request.number;
    const newStatus = payload.action === "closed" && payload.pull_request.merged
      ? "merged"
      : payload.action === "closed"
      ? "closed"
      : null;

    if (newStatus) {
      await supabase
        .from("pull_requests")
        .update({ status: newStatus })
        .eq("github_pr_number", prNumber);

      if (newStatus === "merged") {
        const { data: pr } = await supabase
          .from("pull_requests")
          .select("task_id")
          .eq("github_pr_number", prNumber)
          .single();

        if (pr?.task_id) {
          await supabase
            .from("tasks")
            .update({ status: "completed" })
            .eq("id", pr.task_id);
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}
