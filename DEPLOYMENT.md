# Deployment Guide: RepoForge AI

RepoForge AI is designed to be deployed on **Railway** with **Supabase** as the database.

## Prerequisites

1.  **GitHub App:** Create a GitHub App in your organization settings.
    -   Permissions: Contents (Read & Write), Pull Requests (Read & Write), Metadata (Read), Issues (Read).
    -   Webhooks: Enable with a secret.
2.  **Supabase:** Create a new project.
    -   Enable pgvector extension.
    -   Run migrations from `supabase/migrations/`.
3.  **Redis:** Setup a Redis instance (Railway provides managed Redis).
4.  **OpenAI/Anthropic/Gemini:** Obtain API keys for the indexing and initial agent swarms.

## Environment Variables

Setup the following variables in your Railway project:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# GitHub App
GITHUB_APP_ID=...
GITHUB_PRIVATE_KEY=...
GITHUB_WEBHOOK_SECRET=...

# Infrastructure
REDIS_URL=...
PORT=3000

# Security
ENCRYPTION_SECRET=... (32 byte string)
```

## Deployment Steps

1.  **Database:** Apply the migrations to your Supabase instance.
2.  **Web App:** Connect your repository to Railway.
    -   Root directory: `./`
    -   Build command: `npm run build`
    -   Start command: `npm start`
3.  **Worker:** Create a separate Railway service for the background worker.
    -   Command: `npx ts-node src/lib/queue/worker.ts` (Ensure `ts-node` is in devDependencies or use a built JS file).
4.  **GitHub Webhook:** Update your GitHub App webhook URL to `https://your-app.railway.app/api/github/webhook`.

## Local Development

1.  Clone the repository.
2.  Install dependencies: `npm install`.
3.  Copy `.env.example` to `.env.local` and fill in the values.
4.  Start Docker (required for sandboxing).
5.  Run dev server: `npm run dev`.
6.  Run worker: `npm run dev:worker` (Add this script to package.json if needed).
