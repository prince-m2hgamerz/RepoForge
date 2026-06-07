# RepoForge AI — Complete AI GitHub Engineering Agent SaaS

## Project Overview

Build a production-grade AI Software Engineering Agent platform that allows developers to connect GitHub repositories and assign coding tasks to autonomous AI agents. The platform should analyze repositories, understand project context, create branches, modify code, run validations, create pull requests, and optionally merge approved changes.

The system must support multiple LLM providers using user-supplied API keys and operate across various programming languages and frameworks.

The platform should feel modern, fast, and premium, inspired by Vercel's design language, supporting both dark and light themes.

---

# Core Goal

Allow developers to connect a GitHub repository and give instructions such as:

* Add dark mode
* Fix authentication bug
* Build API endpoint
* Refactor dashboard
* Improve SEO
* Add unit tests
* Upgrade dependencies
* Create admin panel
* Fix TypeScript errors
* Optimize performance

The AI agent should:

1. Understand repository structure
2. Understand project documentation
3. Understand previous pull requests
4. Understand coding standards
5. Understand framework architecture
6. Plan implementation
7. Create branch
8. Modify code
9. Run validations
10. Create pull request
11. Generate change summary
12. Wait for approval
13. Merge after approval

---

# Technology Stack

Frontend:

* Next.js 15 App Router
* TypeScript
* Tailwind CSS
* Shadcn UI
* Framer Motion
* Zustand
* TanStack Query

Backend:

* Supabase
* PostgreSQL
* Supabase Auth
* Supabase Storage
* Supabase Edge Functions

AI:

* Vercel AI SDK
* LangGraph
* LangChain
* OpenAI
* Anthropic
* Gemini
* OpenRouter
* Groq
* DeepSeek

Infrastructure:

* GitHub App
* Docker
* Redis
* BullMQ
* Cloudflare
* Vercel

---

# Main Product Modules

## Authentication

Support:

* Email Login
* GitHub Login
* Magic Link Login

Features:

* User Profiles
* Workspace Creation
* Team Support
* Session Management

---

## GitHub Integration

Users can:

* Connect GitHub account
* Install GitHub App
* Select repositories
* Sync repositories
* View branches
* View pull requests

Agent permissions:

* Read repository
* Read pull requests
* Read issues
* Create branches
* Push commits
* Open pull requests
* Merge pull requests

---

## LLM Provider Manager

Allow users to connect:

* OpenAI
* Anthropic
* Gemini
* OpenRouter
* Groq
* DeepSeek
* Ollama
* Custom OpenAI-compatible endpoints

Store encrypted API keys.

Allow provider selection per project.

Allow model selection.

Allow fallback models.

Allow model routing.

---

# Repository Intelligence Engine

The AI agent must never rely on only source code.

The system should index:

Source Files:

* TS
* TSX
* JS
* JSX
* Python
* PHP
* Java
* Go
* Rust
* C#
* C++
* HTML
* CSS

Documentation:

* README
* CONTRIBUTING
* CHANGELOG
* ROADMAP
* LICENSE

Product Documents:

* PRD
* Specifications
* User Stories
* Requirements

Design Documents:

* Design Systems
* Brand Guidelines
* Theme Files

Configuration:

* package.json
* tsconfig
* eslint
* prettier
* tailwind
* docker

CI/CD:

* GitHub Actions
* Vercel
* Docker
* Kubernetes

Database:

* Prisma
* Drizzle
* SQL
* Supabase Migrations

API Documentation:

* Swagger
* OpenAPI
* Postman Collections

Pull Requests:

* Previous PRs
* Review Comments
* Commit History

Issues:

* Open Issues
* Closed Issues
* Discussions

---

# Repository Knowledge Graph

Create a repository memory layer.

Store:

Framework:

* Next.js
* React
* Vue
* Laravel
* Django

Architecture:

* Monolith
* Monorepo
* Microservices

Coding Standards:

* Formatting Rules
* Naming Conventions

Dependencies

Database Structure

Authentication Method

Deployment Method

Testing Framework

UI Library

Component Library

Business Rules

---

# RAG Context Engine

When user submits a task:

Example:

"Add dark mode to dashboard"

The system should retrieve:

1. Design documents
2. Theme files
3. Existing components
4. Layout files
5. Previous theme-related PRs
6. Coding guidelines

Only relevant context should be sent to the model.

Never send entire repositories.

---

# Agent Architecture

Agent Types

## Planner Agent

Responsibilities:

* Analyze request
* Create execution plan
* Determine affected files
* Estimate complexity

Output:

Step-by-step plan.

---

## Research Agent

Responsibilities:

* Read repository
* Read documentation
* Read issues
* Read PR history

Output:

Context package.

---

## Code Agent

Responsibilities:

* Generate modifications
* Create files
* Update files
* Refactor code

Output:

Patch set.

---

## Review Agent

Responsibilities:

* Check coding standards
* Validate architecture
* Detect breaking changes

Output:

Review report.

---

## Test Agent

Responsibilities:

* Run tests
* Build project
* Run linters
* Run type checking

Output:

Validation report.

---

## GitHub Agent

Responsibilities:

* Create branch
* Commit files
* Push branch
* Create PR
* Merge PR

Output:

Pull request.

---

# Agent Workflow

User Prompt

↓

Planner Agent

↓

Research Agent

↓

Repository Retrieval

↓

Code Agent

↓

Review Agent

↓

Test Agent

↓

GitHub Agent

↓

Pull Request

↓

Approval

↓

Merge

---

# Sandbox Execution

Never execute code on the host server.

Every task should run inside:

* Docker Container
* Isolated Environment
* Temporary Workspace

Container limits:

* CPU Limits
* RAM Limits
* Timeout Limits

Destroy container after completion.

---

# Task System

Statuses:

* Queued
* Running
* Planning
* Coding
* Testing
* Creating PR
* Waiting Approval
* Completed
* Failed

Display live logs.

Display progress.

Display token usage.

Display cost estimates.

---

# Pull Request Generation

PR should include:

Title

Summary

Files Changed

Risks

Testing Performed

Screenshots

Migration Notes

Rollback Instructions

---

# Dashboard

Sections:

Dashboard

Projects

Tasks

Agents

Repositories

Pull Requests

Providers

Usage

Settings

Account

Billing

---

# Landing Page

Inspired by Vercel.

Sections:

Hero

Features

GitHub Integration

AI Workflow

Supported Models

How It Works

Security

Pricing

Testimonials

FAQ

Footer

Animations:

* Smooth scrolling
* Gradient effects
* Interactive cards
* Motion transitions

---

# Security

Encrypt API keys.

Encrypt OAuth tokens.

Audit logging.

Rate limiting.

Role permissions.

Workspace isolation.

Repository isolation.

Secure GitHub App flow.

No plaintext secrets.

Secret rotation support.

---

# Future Features

* Multi-agent collaboration
* Slack integration
* Discord integration
* Jira integration
* Linear integration
* Notion integration
* Figma integration
* Sentry integration
* Autonomous bug fixing
* Automated dependency upgrades
* Security vulnerability remediation
* AI code reviews
* AI architecture reviews
* Self-hosted deployment
* Enterprise SSO
* Organization management

---

# Deliverables

Generate:

1. Full Next.js application.
2. Complete folder structure.
3. Complete Supabase schema.
4. Authentication system.
5. GitHub App integration.
6. Repository indexing engine.
7. Vector search system.
8. Multi-provider AI system.
9. Agent orchestration engine.
10. Task queue architecture.
11. Pull request workflow.
12. Modern Vercel-inspired UI.
13. Dark and light themes.
14. API routes.
15. Database migrations.
16. TypeScript types.
17. Reusable components.
18. Production-ready architecture.
19. Security best practices.
20. Deployment instructions.
