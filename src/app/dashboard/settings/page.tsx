"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { LogOut, User, Shield } from "lucide-react";

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-zinc-500 mt-1">Manage your account and workspace preferences.</p>
      </div>

      {/* Profile */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3 p-4 border-b border-zinc-200 dark:border-zinc-800">
          <User className="h-4 w-4 text-zinc-500" />
          <h2 className="font-semibold text-sm">Profile</h2>
        </div>
        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Display Name</label>
            <Input placeholder="Your name" />
          </div>
          <Button size="sm">Save Changes</Button>
        </div>
      </section>

      {/* Security */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3 p-4 border-b border-zinc-200 dark:border-zinc-800">
          <Shield className="h-4 w-4 text-zinc-500" />
          <h2 className="font-semibold text-sm">Security</h2>
        </div>
        <div className="p-4">
          <p className="text-sm text-zinc-500 mb-4">
            Your session is managed by Supabase Auth. All API keys are encrypted at rest with AES-256-GCM.
          </p>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-xl border border-red-200 dark:border-red-900/50">
        <div className="p-4 border-b border-red-200 dark:border-red-900/50">
          <h2 className="font-semibold text-sm text-red-600 dark:text-red-400">Danger Zone</h2>
        </div>
        <div className="p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Sign out</p>
            <p className="text-xs text-zinc-500">Sign out of your RepoForge account.</p>
          </div>
          <Button variant="outline" size="sm" className="gap-2 text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </section>
    </div>
  );
}
