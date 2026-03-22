# 🤖 ReplyForgeAI — Agent Folder Structure Guide

This guide explains how AI agents (Claude, GPT, Codex) should understand, navigate, and work inside the ReplyForgeAI monorepo.

---

# 🧠 Core Principle

Each folder is **single-responsibility**.

Agents should:
- Read only required folders
- Avoid loading entire repo
- Work module-by-module

---

# 📦 ROOT LEVEL

```
replyforgeai/
```

### Files:
- `CLAUDE.md` → Global brain (rules, prompts, architecture)
- `README.md` → Project overview
- `package.json` → Monorepo config
- `turbo.json` → Build pipeline
- `.env.example` → Environment variables

👉 Agent Rule:
> Always read `CLAUDE.md` first before generating code

---

# 🤖 `.claude/` (AI SYSTEM LAYER)

## Purpose:
Defines AI behavior, skills, and workflows

### Structure:
- `commands/` → reusable tasks
- `skills/` → domain capabilities
- `agents/` → multi-agent roles
- `mcp.json` → tool integrations

👉 Agent Rule:
- Use skills before generating new logic
- Reuse commands instead of rewriting flows

---

# 🚀 `apps/` (EXECUTABLE APPS)

## 1. `apps/api/` (CORE BACKEND)

### Contains:
- modules/
- routes/
- controllers/
- services/

👉 Agent Rule:
- Never mix business logic in routes
- Always use service layer

---

## 2. `apps/extension/`

### Contains:
- content scripts
- UI injection logic

👉 Agent Rule:
- Only UI + minimal logic
- Never put secrets here

---

## 3. `apps/web/`

### Contains:
- dashboard UI
- analytics views

👉 Agent Rule:
- Fetch data via API only
- No direct DB access

---

## 4. `apps/jobs/`

### Contains:
- background workers
- cron jobs

👉 Agent Rule:
- Use for async tasks only
- No HTTP logic

---

## 5. `apps/admin/`

### Contains:
- internal tools
- moderation panels

---

# 📦 `packages/` (SHARED CORE)

## Purpose:
Reusable business logic

---

## Key Packages:

### `ai-core/`
- AI model abstraction
- routing between models

👉 Agent Rule:
- All AI calls must go through this

---

### `prompts/`
- structured prompts

👉 Rule:
- Never hardcode prompts in services

---

### `scoring-engine/`
- implements ReplyScore logic

👉 Based on scoring system:
- hook
- relevance
- clarity
- engagement

---

### `database/`
- Prisma schema

👉 Rule:
- Never query DB outside this layer

---

### `auth/`
- JWT logic

---

### `billing/`
- Stripe integration
- plan limits

---

### `entitlements/`
- feature gating

---

### `analytics-engine/`
- performance tracking

---

### `automation-engine/`
- rule-based automation

---

# ⚙️ `infra/`

### Contains:
- Docker
- deployment configs
- monitoring

👉 Agent Rule:
- Do not modify unless infra task

---

# 📚 `docs/`

### Contains:
- architecture
- API docs
- pricing

👉 Agent Rule:
- Use as source of truth before coding

---

# 🧪 `tests/`

### Types:
- unit
- integration
- e2e

👉 Rule:
- Always add tests for new logic

---

# 🧾 `scripts/`

### Contains:
- setup scripts
- deployment scripts

---

# 🔥 AGENT WORKFLOW RULES

## When adding a feature:

1. Add schema (if needed) → `packages/database`
2. Add logic → `packages/*`
3. Add service → `apps/api/modules`
4. Add route → `apps/api/routes`
5. Add UI → `apps/web` or `extension`

---

# 🚫 WHAT NOT TO DO

- ❌ No business logic in controllers
- ❌ No prompts inside services
- ❌ No direct DB calls in UI
- ❌ No secrets in extension

---

# ⚡ IDEAL FLOW (FOR AGENTS)

```
User request
→ Read CLAUDE.md
→ Identify module
→ Use existing package
→ Add minimal code
→ Return clean output
```

---

# 🚀 FINAL NOTE

This repo is designed for:
- AI-first development
- modular scaling
- fast iteration

Agents should:
> Think in systems, not files
