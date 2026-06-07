import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function run() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  
  if (!url || !serviceKey) {
    console.error("Missing SUPABASE env vars");
    return;
  }
  
  try {
    const res = await fetch(`${url}/rest/v1/?apikey=${serviceKey}`);
    const data: any = await res.json();
    for (const [tableName, definition] of Object.entries(data.definitions || {})) {
      console.log(`\nTable: ${tableName}`);
      const properties = Object.keys((definition as any).properties || {});
      console.log("Columns:", properties);
    }
  } catch (err: any) {
    console.error("Error fetching schema:", err.message);
  }
}

run();
