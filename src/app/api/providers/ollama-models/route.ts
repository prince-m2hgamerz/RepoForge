import { NextResponse } from "next/server";

export async function GET() {
  let ollamaUrl = process.env.OLLAMA_BASE_URL 
    ? new URL(process.env.OLLAMA_BASE_URL).origin 
    : "http://127.0.0.1:11434";

  if (ollamaUrl.includes("localhost")) {
    ollamaUrl = ollamaUrl.replace("localhost", "127.0.0.1");
  }

  try {
    const res = await fetch(`${ollamaUrl}/api/tags`, {
      method: "GET",
      // Set a short timeout so local page load doesn't hang if Ollama isn't running
      signal: AbortSignal.timeout(2000),
    });

    if (!res.ok) {
      throw new Error(`Ollama responded with status: ${res.status}`);
    }

    const data = await res.json();
    const models = (data?.models as any[])?.map((m: any) => m.name) || [];
    return NextResponse.json({ models });
  } catch (err: any) {
    console.warn("[Ollama Proxy] Local Ollama not reachable:", err.message);
    return NextResponse.json({ models: [], error: err.message });
  }
}
