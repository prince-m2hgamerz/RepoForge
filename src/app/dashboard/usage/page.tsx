import { createClient } from "@/lib/supabase/server";
import { Cpu, DollarSign, Zap, BarChart3 } from "lucide-react";

export default async function UsagePage() {
  const supabase = await createClient();
  const { data: tasks } = await supabase
    .from("tasks")
    .select("token_usage, cost_estimate, status, created_at")
    .eq("status", "completed");

  const totalTokens = tasks?.reduce((acc, t) => acc + (t.token_usage?.total ?? 0), 0) ?? 0;
  const totalCost = tasks?.reduce((acc, t) => acc + (t.cost_estimate ?? 0), 0) ?? 0;
  const totalTasks = tasks?.length ?? 0;

  const stats = [
    { label: "Total Tokens Used", value: totalTokens.toLocaleString(), icon: Cpu, accent: "#3b82f6" },
    { label: "Estimated Cost", value: `$${totalCost.toFixed(4)}`, icon: DollarSign, accent: "#22c55e" },
    { label: "Tasks Completed", value: totalTasks.toString(), icon: Zap, accent: "#8b5cf6" },
  ];

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div>
        <h1 className="page-heading">Usage</h1>
        <p className="page-subheading">Token consumption and cost estimates across all completed tasks.</p>
      </div>

      {/* Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: `${s.accent}18`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 14,
              }}
            >
              <s.icon style={{ width: 15, height: 15, color: s.accent }} />
            </div>
            <p style={{ fontSize: 28, fontWeight: 700, color: "var(--ink)", lineHeight: 1, margin: "0 0 5px" }}>
              {s.value}
            </p>
            <p style={{ fontSize: 12, color: "var(--body-color)", margin: 0 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Info card */}
      <div className="list-card">
        <div className="list-card-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <BarChart3 style={{ width: 13, height: 13, color: "var(--mute)" }} />
            <p className="list-card-title">About Usage Data</p>
          </div>
        </div>
        <div style={{ padding: "16px 18px" }}>
          <p style={{ fontSize: 13, color: "var(--body-color)", lineHeight: 1.65, margin: 0 }}>
            Detailed per-task breakdowns, provider-level usage stats, and billing history will be available here.
            Cost estimates are calculated based on the model pricing at time of execution.
            Only <strong>completed</strong> tasks are counted in these totals.
          </p>
        </div>
      </div>
    </div>
  );
}
