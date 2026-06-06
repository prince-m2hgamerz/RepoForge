import { createClient } from "@/lib/supabase/server";
import TasksClient from "./client";

export default async function TasksPage() {
  const supabase = await createClient();

  const [{ data: tasks }, { data: repos }, { data: providers }] = await Promise.all([
    supabase.from("tasks").select("*, repositories(full_name)").order("created_at", { ascending: false }),
    supabase.from("repositories").select("id, full_name"),
    supabase.from("llm_providers").select("id, label, provider, model"),
  ]);

  return (
    <TasksClient
      tasks={tasks ?? []}
      repositories={repos ?? []}
      providers={providers ?? []}
    />
  );
}
