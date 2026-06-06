import { createClient } from "@/lib/supabase/server";
import { Cpu, DollarSign, Zap } from "lucide-react";

export default async function UsagePage() {
  const supabase = await createClient();
  const { data: tasks } = await supabase
    .from("tasks")
    .select("token_usage, cost_estimate, status, created_at")
    .eq("status", "completed");

  const totalTokens = tasks?.reduce((acc, t) => acc + (t.token_usage?.total ?? 0), 0) ?? 0;
  const totalCost = tasks?.reduce((acc, t) => acc + (t.cost_estimate ?? 0), 0) ?? 0;
  const totalTasks = tasks?.length ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Usage</h1>
        <p className="text-zinc-500 mt-1">Token consumption and cost estimates across all tasks.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
          <Cpu className="h-6 w-6 mb-3 text-blue-600" />
          <div className="text-3xl font-bold">{totalTokens.toLocaleString()}</div>
          <div className="text-sm text-zinc-500 mt-1">Total Tokens Used</div>
        </div>
        <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
          <DollarSign className="h-6 w-6 mb-3 text-emerald-600" />
          <div className="text-3xl font-bold">${totalCost.toFixed(4)}</div>
          <div className="text-sm text-zinc-500 mt-1">Estimated Cost</div>
        </div>
        <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
          <Zap className="h-6 w-6 mb-3 text-purple-600" />
          <div className="text-3xl font-bold">{totalTasks}</div>
          <div className="text-sm text-zinc-500 mt-1">Tasks Completed</div>
        </div>
      </div>

      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
        <p className="text-sm text-zinc-500">
          Detailed per-task breakdowns, provider-level usage stats, and billing history will be available here.
          Cost estimates are calculated based on the model pricing at time of execution.
        </p>
      </div>
    </div>
  );
}
