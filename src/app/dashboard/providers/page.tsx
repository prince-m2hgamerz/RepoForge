import { createClient } from "@/lib/supabase/server";
import ProvidersClient from "@/components/providers/providers-client";

export default async function ProvidersPage() {
  const supabase = await createClient();
  const { data: providers } = await supabase
    .from("llm_providers")
    .select("id, workspace_id, provider, label, model, is_default, created_at")
    .order("created_at", { ascending: false });

  return <ProvidersClient existingProviders={providers ?? []} />;
}
