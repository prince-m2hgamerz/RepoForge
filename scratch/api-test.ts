import { createClient } from "@supabase/supabase-js";
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function run() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const supabase = createClient(url, serviceKey);
  
  const { data, error } = await supabase
    .from("llm_providers")
    .select("*")
    .eq("id", "224bb926-024f-4ccf-a901-9b1c997dffd0")
    .single();
    
  if (error) {
    console.error("Error fetching provider:", error);
  } else {
    console.log("Provider details:", JSON.stringify(data, null, 2));
  }
}

run();
