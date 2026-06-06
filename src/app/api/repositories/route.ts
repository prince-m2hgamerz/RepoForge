import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { data, error } = await supabase
    .from("repositories")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const body = await req.json();
  const { github_repo_id, full_name, description, default_branch, is_private, installation_id } = body;

  const { data: profile } = await supabase
    .from("profiles")
    .select("workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.workspace_id) return new Response("No workspace", { status: 400 });

  const { data: installation } = await supabase
    .from("github_installations")
    .select("id")
    .eq("installation_id", installation_id)
    .single();

  const { data, error } = await supabase
    .from("repositories")
    .insert({
      workspace_id: profile.workspace_id,
      installation_id: installation?.id,
      github_repo_id,
      full_name,
      description,
      default_branch: default_branch ?? "main",
      is_private: is_private ?? false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
