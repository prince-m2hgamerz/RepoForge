import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { error } = await supabase.from("llm_providers").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const body = await req.json();
  const { is_default, label, model, api_key } = body;

  const { data: provider, error: fetchErr } = await supabase
    .from("llm_providers")
    .select("workspace_id")
    .eq("id", id)
    .single();

  if (fetchErr || !provider) {
    return NextResponse.json({ error: "Provider not found" }, { status: 404 });
  }

  if (is_default) {
    // Clear default status for all providers in this workspace
    await supabase
      .from("llm_providers")
      .update({ is_default: false })
      .eq("workspace_id", provider.workspace_id);
  }

  const updates: any = {};
  if (is_default !== undefined) updates.is_default = is_default;
  if (label !== undefined) updates.label = label;
  if (model !== undefined) updates.model = model;
  if (api_key !== undefined) {
    const { encrypt } = await import("@/lib/security/encryption");
    updates.api_key_encrypted = encrypt(api_key);
  }

  const { data, error } = await supabase
    .from("llm_providers")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

