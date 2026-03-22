# Prompt Compatibility Matrix

This project now uses one canonical context source plus platform adapters.

## Canonical
- AGENTS.md (primary instructions and operational guide)

## Platform adapters
- CLAUDE.md -> points Claude to AGENTS.md and .claude command templates
- replit.md -> Replit-ready startup and verification flow
- LOVABLE.md -> Lovable UI/UX and integration constraints

## Prompt source of truth
- docs/prompts/replyforgeai-master-prompt.md is canonical
- MEGA_PROJECT_PROMPT.md is a legacy redirect stub
- MEGA_PROJECT_PROMPT (2).md was reconciled and removed on 2026-03-22
- Reconciliation log: docs/changelog/prompt-reconciliation-2026-03-22.md

## Recommended usage by platform
- Codex: read AGENTS.md first, then relevant docs/
- Claude: read CLAUDE.md, then AGENTS.md, then .claude/commands
- Replit: read replit.md, then AGENTS.md
- Lovable: read LOVABLE.md, then AGENTS.md
