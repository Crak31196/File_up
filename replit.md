# Replit Agent Instructions

Use AGENTS.md as canonical project instructions.

## Start here
1. Read AGENTS.md.
2. Run: pnpm install
3. Run: pnpm local:doctor
4. Run: pnpm local:verify:fast

## Local preview
- Web: http://localhost:3020
- API health: http://localhost:4010/health

## Replit-focused notes
- Prefer fast verification loops over full image builds while iterating.
- Keep response summaries short with clear file/command references.
- If ports are occupied, use scripts/setup/local-dev.sh defaults or free ports before retry.
