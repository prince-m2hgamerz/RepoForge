# RepoForge AI Engineering Guidelines

## Security Mandates

- **API Keys:** NEVER log or print API keys. Always use the encryption utility in `src/lib/security/encryption.ts` (to be implemented) before storing in the database.
- **Sandbox Execution:** Code MUST only be executed within Docker containers using the utility in `src/lib/sandbox/docker.ts`. Ensure containers have resource limits and no unrestricted network access.
- **Data Isolation:** All database queries MUST include a `workspace_id` filter to ensure team isolation. Use Supabase RLS policies as the primary defense.
- **GitHub Tokens:** Use installation-specific short-lived tokens via the GitHub App. Never store user personal access tokens.

## Architecture

- **Agents:** Use LangGraph for agent orchestration. Individual agent logic should reside in `src/lib/agents/nodes/`.
- **Database:** Supabase is the source of truth. Use `src/lib/supabase/server.ts` for server-side operations.
- **Queue:** BullMQ is used for long-running AI tasks. Ensure the worker process is separate from the Next.js API process in production.

## Style

- **UI:** Follow the Vercel design language (minimalist, high contrast, subtle animations).
- **Types:** Strict TypeScript is required. No `any` types.
- **Formatting:** Prettier and ESLint are mandatory.
