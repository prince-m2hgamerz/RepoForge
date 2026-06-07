# Localhost Setup Guide

## 1. Get your GitHub Client Secret

Go to: https://github.com/settings/apps/repoforge-ai
→ "Client secrets" → Generate a new client secret
→ Paste into `.env.local`:
```
GITHUB_CLIENT_SECRET=your_secret_here
```

---

## 2. Update GitHub App URLs for localhost

Go to: https://github.com/settings/apps/repoforge-ai → Edit

**Callback URL** — update to:
```
http://localhost:3000/api/auth/github/callback
```
(keep the production one for later: https://repoforge.m2hio.in/api/auth/github/callback)

**Setup URL** — set to:
```
http://localhost:3000/api/github/install
```

**Webhook URL** — for localhost you need a tunnel. Use smee.io:
```bash
npm install -g smee-client
# Go to https://smee.io → New channel → copy the URL
smee -u https://smee.io/YOUR_CHANNEL -t http://localhost:3000/api/github/webhook
```

---

## 3. Configure Supabase Auth

Go to: https://supabase.com/dashboard/project/jmaxrbdmvbfdzibieead/auth/url-configuration

**Site URL:**
```
http://localhost:3000
```

**Redirect URLs — add all of these:**
```
http://localhost:3000/auth/callback
http://localhost:3000/**
https://repoforge.m2hio.in/auth/callback
```

**GitHub OAuth Provider:**
Go to: Auth → Providers → GitHub → Enable
- Client ID: `Iv23liObK5Vf3frJ8HY2`
- Client Secret: (same one from step 1)

---

## 4. Run database migrations

Go to your Supabase SQL editor:
https://supabase.com/dashboard/project/jmaxrbdmvbfdzibieead/sql/new

Run these files IN ORDER:
1. `supabase/migrations/20240606000000_initial_schema.sql`
2. `supabase/migrations/20240606000001_pgvector.sql`
3. `supabase/migrations/20240607000000_full_schema.sql`

---

## 5. Final .env.local

```env
NEXT_PUBLIC_SUPABASE_URL=https://jmaxrbdmvbfdzibieead.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

GITHUB_APP_ID=3980655
GITHUB_CLIENT_ID=Iv23liObK5Vf3frJ8HY2
GITHUB_CLIENT_SECRET=           ← FILL THIS IN
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nMIIE...\n-----END RSA PRIVATE KEY-----"
GITHUB_WEBHOOK_SECRET=8f3a2d91e6c7b4a5d8f9e1c2b3a4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2
NEXT_PUBLIC_GITHUB_APP_SLUG=repoforge-ai

REDIS_URL=redis://localhost:6379
ENCRYPTION_SECRET=RepoForgeAI-Secret-Key-32chars!!
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 6. Start the app

```bash
npm run dev
```

Visit http://localhost:3000

---

## 7. The full flow

1. User clicks **Sign in** → GitHub OAuth → Supabase creates session
2. `/auth/callback` → creates workspace + profile → redirects to `/dashboard`
3. User clicks **New Task** → repo selector page
4. No repos yet → clicks **Install GitHub App** → GitHub install page opens
5. After installing → GitHub redirects to:
   `http://localhost:3000/api/auth/github/callback?installation_id=XXX&setup_action=install`
6. Route checks session → syncs repos → redirects to `/dashboard/repositories`
7. User picks a repo + provider → **Start Agent Chat** → agent runs → PR created
