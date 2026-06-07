import { createClient } from "@supabase/supabase-js";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function run() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  
  if (!url || !serviceKey) {
    console.error("Missing SUPABASE env vars");
    return;
  }
  
  const supabase = createClient(url, serviceKey);
  
  const tables = [
    "workspaces",
    "profiles",
    "github_installations",
    "llm_providers",
    "repositories",
    "tasks",
    "pull_requests",
    "audit_logs"
  ];

  for (const table of tables) {
    console.log(`=== Querying table: ${table} ===`);
    const { data, error } = await supabase.from(table).select("*").limit(1);
    if (error) {
      console.error(`Error on ${table}:`, error.message, error.code);
    } else {
      console.log(`Success on ${table}:`, data);
    }
  }
}

run();
