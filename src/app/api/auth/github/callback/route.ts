import { NextResponse } from "next/server";

/**
 * This route matches the "Callback URL" set in the GitHub App settings:
 * https://repoforge.m2hio.in/api/auth/github/callback
 * (also works on localhost:3000/api/auth/github/callback)
 *
 * GitHub App user authorization sends: ?code=xxx&installation_id=xxx&setup_action=install
 * We forward the code to Supabase's /auth/callback for session creation,
 * then redirect to /api/github/install for repo sync.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;

  const code = searchParams.get("code");
  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action");

  // If there's a code, this is a Supabase OAuth callback — forward it
  if (code) {
    const params = new URLSearchParams({ code });
    if (installationId) params.set("next", `/api/github/install?installation_id=${installationId}&setup_action=${setupAction ?? "install"}`);
    return NextResponse.redirect(`${baseUrl}/auth/callback?${params.toString()}`);
  }

  // No code — just an install callback without OAuth
  if (installationId) {
    return NextResponse.redirect(`${baseUrl}/api/github/install?installation_id=${installationId}&setup_action=${setupAction ?? "install"}`);
  }

  return NextResponse.redirect(`${baseUrl}/dashboard`);
}
