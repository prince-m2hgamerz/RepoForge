import { Search, Bot, Code, CheckCircle, Shield, GitBranch } from "lucide-react";

const AGENTS = [
  {
    icon: Search,
    name: "Research Agent",
    desc: "Reads the repository, documentation, issues, and PR history to build a comprehensive context package.",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-100 dark:bg-blue-900/20",
  },
  {
    icon: Bot,
    name: "Planner Agent",
    desc: "Analyzes the task request, creates a step-by-step execution plan, and identifies affected files.",
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-100 dark:bg-purple-900/20",
  },
  {
    icon: Code,
    name: "Code Agent",
    desc: "Generates code modifications, creates new files, and refactors existing code based on the plan.",
    color: "text-yellow-600 dark:text-yellow-400",
    bg: "bg-yellow-100 dark:bg-yellow-900/20",
  },
  {
    icon: CheckCircle,
    name: "Review Agent",
    desc: "Checks coding standards, validates architecture decisions, and detects potential breaking changes.",
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-100 dark:bg-orange-900/20",
  },
  {
    icon: Shield,
    name: "Test Agent",
    desc: "Runs test suites, builds the project, executes linters, and performs type checking in a sandbox.",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100 dark:bg-emerald-900/20",
  },
  {
    icon: GitBranch,
    name: "GitHub Agent",
    desc: "Creates branches, commits files, pushes changes, and opens pull requests with full metadata.",
    color: "text-pink-600 dark:text-pink-400",
    bg: "bg-pink-100 dark:bg-pink-900/20",
  },
];

export default function AgentsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agent Swarm</h1>
        <p className="text-zinc-500 mt-1">
          Each task is orchestrated through a LangGraph-powered pipeline of specialized agents.
        </p>
      </div>

      {/* Pipeline visualization */}
      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Execution Pipeline</p>
        <div className="flex flex-wrap items-center gap-2">
          {AGENTS.map((agent, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${agent.bg} ${agent.color}`}>
                <agent.icon className="h-3.5 w-3.5" />
                {agent.name.replace(" Agent", "")}
              </div>
              {i < AGENTS.length - 1 && (
                <span className="text-zinc-300 dark:text-zinc-700 text-sm">→</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Agent cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {AGENTS.map((agent, i) => (
          <div key={i} className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-start gap-4">
              <div className={`h-10 w-10 rounded-xl ${agent.bg} flex items-center justify-center shrink-0`}>
                <agent.icon className={`h-5 w-5 ${agent.color}`} />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{agent.name}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{agent.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
