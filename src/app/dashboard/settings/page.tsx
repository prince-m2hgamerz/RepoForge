"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { LogOut, User, Shield, Key } from "lucide-react";

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="dash-page" style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 640 }}>
      {/* Header */}
      <div>
        <h1 className="page-heading" style={{ letterSpacing: "-0.02em" }}>Settings</h1>
        <p className="page-subheading">Manage your RepoForge account and workspace security.</p>
      </div>

      {/* Profile Section */}
      <div className="list-card animate-fade-up" style={{ borderRadius: 12 }}>
        <div className="list-card-header" style={{ padding: "14px 18px", borderBottom: "1px solid var(--hairline)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <User style={{ width: 13, height: 13, color: "var(--mute)" }} />
            <p className="list-card-title" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em" }}>Workspace Profile</p>
          </div>
        </div>
        <div style={{ padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--body-color)" }}>Display Name</label>
            <input
              type="text"
              placeholder="Your name"
              className="input-focus"
              style={{ 
                maxWidth: 320,
                width: "100%",
                height: 40,
                borderRadius: 8,
                border: "1px solid var(--hairline)",
                background: "var(--surface-soft)",
                color: "var(--ink)",
                fontSize: 13.5,
                padding: "0 14px",
                fontFamily: "inherit"
              }}
            />
          </div>
          <div>
            <button className="btn btn-primary" style={{ height: 34, fontSize: 12.5, fontWeight: 600, borderRadius: 6 }}>
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="list-card animate-fade-up" style={{ borderRadius: 12 }}>
        <div className="list-card-header" style={{ padding: "14px 18px", borderBottom: "1px solid var(--hairline)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Shield style={{ width: 13, height: 13, color: "var(--mute)" }} />
            <p className="list-card-title" style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em" }}>System Security</p>
          </div>
        </div>
        <div style={{ padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 6,
              background: "var(--surface-soft)", border: "1px solid var(--hairline)",
              display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", flexShrink: 0
            }}>
              <Key style={{ width: 13, height: 13, color: "var(--mute)" }} />
            </div>
            <p style={{ fontSize: 13.5, color: "var(--body-color)", lineHeight: 1.6, margin: 0 }}>
              Your account authentication is secured via Supabase Auth. 
              All workspace API credentials and GitHub installation secrets are stored encrypted using industry-standard AES-256-GCM.
            </p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div
        className="list-card animate-fade-up"
        style={{ borderColor: "rgba(239,68,68,0.25)", borderRadius: 12 }}
      >
        <div
          className="list-card-header"
          style={{ borderBottomColor: "rgba(239,68,68,0.25)", padding: "14px 18px" }}
        >
          <p className="list-card-title" style={{ color: "#ef4444", fontSize: 11, fontWeight: 700, letterSpacing: "0.04em" }}>Danger Zone</p>
        </div>
        <div style={{ padding: "20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <p style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)", margin: "0 0 3px" }}>Sign out of account</p>
            <p style={{ fontSize: 12, color: "var(--body-color)", margin: 0 }}>Log out of RepoForge on this browser session.</p>
          </div>
          <button
            className="btn btn-secondary"
            style={{ 
              height: 34, fontSize: 12.5, fontWeight: 600, 
              color: "#ef4444", borderColor: "rgba(239,68,68,0.25)", 
              flexShrink: 0, borderRadius: 6,
              display: "flex", alignItems: "center", gap: 5
            }}
            onClick={handleSignOut}
          >
            <LogOut style={{ width: 13, height: 13 }} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
