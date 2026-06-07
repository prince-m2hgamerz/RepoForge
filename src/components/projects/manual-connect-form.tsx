"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";

export default function ManualConnectForm({ githubAppUrl }: { githubAppUrl: string }) {
  const [installId, setInstallId] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const connect = async () => {
    const id = installId.trim();
    if (!id || isNaN(Number(id))) {
      setMsg("Please enter a valid numeric installation ID.");
      setState("error");
      return;
    }
    setState("loading");
    setMsg("");
    try {
      const res = await fetch("/api/github/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ installation_id: Number(id) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error ?? "Connection failed");
        setState("error");
        return;
      }
      setState("done");
      setMsg(`Synced ${data.synced ?? 0} repositories.`);
      setTimeout(() => router.refresh(), 1000);
    } catch (e: any) {
      setMsg(e.message ?? "Network error");
      setState("error");
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <p style={{ fontSize: 13, color: "var(--body-color)", marginBottom: 10 }}>
        Already installed the app?{" "}
        <a
          href="https://github.com/settings/installations"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--ink)", textDecoration: "underline" }}
        >
          Find your installation ID
        </a>{" "}
        and enter it below:
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          type="text"
          value={installId}
          onChange={(e) => setInstallId(e.target.value)}
          placeholder="e.g. 12345678"
          className="input-pill"
          style={{ maxWidth: 200, height: 36 }}
          onKeyDown={(e) => e.key === "Enter" && connect()}
        />
        <button
          onClick={connect}
          disabled={state === "loading" || state === "done"}
          className="btn btn-primary"
          style={{ height: 36, fontSize: 13 }}
        >
          {state === "loading" ? (
            <Loader2 style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} />
          ) : (
            <RefreshCw style={{ width: 13, height: 13 }} />
          )}
          {state === "loading" ? "Connecting…" : state === "done" ? "Connected!" : "Connect"}
        </button>
      </div>
      {msg && (
        <p style={{ fontSize: 12, marginTop: 8, color: state === "error" ? "#ef4444" : "#16a34a" }}>
          {msg}
        </p>
      )}
    </div>
  );
}
