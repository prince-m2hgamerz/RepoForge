"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function SyncReposButton({ installationId }: { installationId: number }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [count, setCount] = useState(0);
  const [errMsg, setErrMsg] = useState("");
  const router = useRouter();

  const sync = async () => {
    setState("loading");
    setErrMsg("");
    try {
      const res = await fetch("/api/github/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ installation_id: installationId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrMsg(data.error ?? "Sync failed");
        setState("error");
        return;
      }
      setCount(data.synced ?? 0);
      setState("done");
      // Refresh after a brief moment so the user sees the success state
      setTimeout(() => {
        router.refresh();
        setState("idle");
      }, 2000);
    } catch (e: any) {
      setErrMsg(e.message ?? "Network error");
      setState("error");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-start" }}>
      <button
        onClick={sync}
        disabled={state === "loading" || state === "done"}
        className={`btn ${state === "done" ? "btn-secondary" : "btn-primary"}`}
        style={{ height: 36, fontSize: 13 }}
      >
        {state === "loading" && (
          <Loader2 style={{ width: 13, height: 13, animation: "spin 1s linear infinite" }} />
        )}
        {state === "done" && (
          <CheckCircle2 style={{ width: 13, height: 13, color: "#22c55e" }} />
        )}
        {state === "error" && (
          <AlertCircle style={{ width: 13, height: 13, color: "#ef4444" }} />
        )}
        {(state === "idle" || state === "error") && !["loading", "done"].includes(state) && state === "idle" && (
          <RefreshCw style={{ width: 13, height: 13 }} />
        )}
        {state === "loading"
          ? "Syncing…"
          : state === "done"
          ? `Synced ${count} repo${count !== 1 ? "s" : ""}`
          : state === "error"
          ? "Retry Sync"
          : "Sync Repositories"}
      </button>
      {state === "error" && errMsg && (
        <p style={{ fontSize: 12, color: "#ef4444", margin: 0, maxWidth: 260 }}>
          {errMsg}
        </p>
      )}
    </div>
  );
}
