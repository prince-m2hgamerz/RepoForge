import { createClient } from "@/lib/supabase/server";
import { encrypt } from "@/lib/security/encryption";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { provider, api_key, model, label } = await req.json();

  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.workspace_id) return new Response("No workspace", { status: 400 });

  const encryptedKey = api_key ? encrypt(api_key) : "";

  const { data, error } = await supabase
    .from("llm_providers")
    .insert({
      workspace_id: profile.workspace_id,
      provider,
      label,
      api_key_encrypted: encryptedKey,
      model,
    })
    .select("id, provider, label, model, is_default, created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { data } = await supabase
    .from("llm_providers")
    .select("id, provider, label, model, is_default, created_at")
    .order("created_at", { ascending: false });

  return NextResponse.json(data ?? []);
}
