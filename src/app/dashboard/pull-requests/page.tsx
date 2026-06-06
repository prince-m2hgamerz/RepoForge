import { createClient } from "@/lib/supabase/server";
import { GitPullRequest, ExternalLink, GitMerge, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_STYLES: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  merged: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  closed: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  open: <GitPullRequest className="h-4 w-4" />,
  merged: <GitMerge className="h-4 w-4" />,
  closed: <XCircle className="h-4 w-4" />,
};

export default async function PullRequestsPage() {
  const supabase = await createClient();
  const { data: prs } = await supabase
    .from("pull_requests")
    .select("*, repositories(full_name), tasks(title)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pull Requests</h1>
        <p className="text-zinc-500 mt-1">Pull requests created by RepoForge agents.</p>
      </div>

      {!prs?.length ? (
        <div className="flex flex-col items-center justify-center p-16 border-2 border-dashed rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
          <GitPullRequest className="h-12 w-12 mb-4 text-zinc-400" />
          <h3 className="text-lg font-semibold mb-2">No pull requests yet</h3>
          <p className="text-zinc-500 text-sm">Run a task to have an agent create a pull request.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
          {prs.map((pr: any) => (
            <div key={pr.id} className="flex items-start gap-4 p-4">
              <div className="mt-0.5">
                <GitPullRequest className="h-5 w-5 text-zinc-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{pr.title}</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {(pr.repositories as any)?.full_name} · #{pr.github_pr_number}
                </p>
                {pr.summary && (
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{pr.summary}</p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[pr.status]}`}>
                  {STATUS_ICON[pr.status]}
                  {pr.status}
                </span>
                <a href={pr.pr_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
