"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

/**
 * Shown when the user lands on the repositories page with error=no_workspace.
 * Calls /api/user/provision to self-heal their missing workspace/profile,
 * then reloads the page.
 */
export default function ProvisionAccountButton() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function handleProvision() {
    setState("loading");
    try {
      const res = await fetch("/api/user/provision", { method: "POST" });
      const json = await res.json();

      if (!res.ok) {
        setState("error");
        setMsg(json.error ?? "Provisioning failed.");
        return;
      }

      setState("done");
      setMsg("Account repaired! Reloading…");
      // Clear the error param and refresh
      setTimeout(() => {
        router.replace("/dashboard/repositories");
        router.refresh();
      }, 1200);
    } catch (e: any) {
      setState("error");
      setMsg(e?.message ?? "Network error");
    }
  }

  const isLoading = state === "loading";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      <button
        id="provision-account-btn"
        className="btn btn-primary"
        style={{ height: 36, fontSize: 13 }}
        onClick={handleProvision}
        disabled={isLoading || state === "done"}
      >
        <RefreshCw
          style={{
            width: 13,
            height: 13,
            animation: isLoading ? "spin 1s linear infinite" : undefined,
          }}
        />
        {isLoading ? "Repairing account…" : "Repair my account"}
      </button>

      {state === "done" && (
        <p style={{ fontSize: 12, color: "#16a34a", margin: 0, display: "flex", alignItems: "center", gap: 4 }}>
          <CheckCircle style={{ width: 12, height: 12 }} /> {msg}
        </p>
      )}
      {state === "error" && (
        <p style={{ fontSize: 12, color: "#dc2626", margin: 0, display: "flex", alignItems: "center", gap: 4 }}>
          <AlertCircle style={{ width: 12, height: 12 }} /> {msg}
        </p>
      )}
    </div>
  );
}
