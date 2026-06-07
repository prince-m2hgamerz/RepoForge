"use client";

import { useState } from "react";
import { RefreshCw, CheckCircle, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Client button that calls /api/github/check-install
 * to scan GitHub for any existing app installations.
 * Useful when the GitHub App Setup URL wasn't configured correctly.
 */
export default function CheckInstallButton() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "found" | "notfound" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function handleCheck() {
    setState("loading");
    try {
      const res = await fetch("/api/github/check-install");
      const json = await res.json();

      if (!res.ok) {
        setState("error");
        setMsg(json.error ?? "Failed to check installation");
        return;
      }

      if (json.found > 0) {
        setState("found");
        setMsg(`Found ${json.found} installation(s). Refreshing…`);
        // Redirect to repositories page
        setTimeout(() => {
          router.push("/dashboard/repositories?installed=true");
          router.refresh();
        }, 1000);
      } else {
        setState("notfound");
        setMsg("No installations found. Please install the GitHub App first.");
        setTimeout(() => setState("idle"), 4000);
      }
    } catch (e: any) {
      setState("error");
      setMsg(e?.message ?? "Network error");
    }
  }

  const isLoading = state === "loading";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <button
        id="check-install-btn"
        className="btn btn-secondary"
        style={{ height: 34, fontSize: 13 }}
        onClick={handleCheck}
        disabled={isLoading || state === "found"}
      >
        <RefreshCw
          style={{
            width: 13,
            height: 13,
            animation: isLoading ? "spin 1s linear infinite" : undefined,
          }}
        />
        {isLoading ? "Checking…" : "Already installed? Click to detect"}
      </button>

      {state === "found" && (
        <p style={{ fontSize: 12, color: "#16a34a", margin: 0, display: "flex", alignItems: "center", gap: 4 }}>
          <CheckCircle style={{ width: 12, height: 12 }} /> {msg}
        </p>
      )}
      {(state === "notfound" || state === "error") && (
        <p style={{ fontSize: 12, color: "#dc2626", margin: 0, display: "flex", alignItems: "center", gap: 4 }}>
          <AlertCircle style={{ width: 12, height: 12 }} /> {msg}
        </p>
      )}
    </div>
  );
}
