# Prompt Reconciliation (2026-03-22)

## Scope
Reconciled `MEGA_PROJECT_PROMPT.md` and `MEGA_PROJECT_PROMPT (2).md` into a single canonical prompt source.

## Result
- Canonical retained: `MEGA_PROJECT_PROMPT.md`
- Duplicate removed: `MEGA_PROJECT_PROMPT (2).md`

## Later repository cleanup
After the initial reconciliation, the canonical prompt was moved to `docs/prompts/replyforgeai-master-prompt.md` so prompt documentation lives under `docs/prompts/`.
`MEGA_PROJECT_PROMPT.md` was then reduced to a redirect stub for backward compatibility with older links and tooling.

## Diff summary
`MEGA_PROJECT_PROMPT.md` was a strict superset at reconciliation time.
The removed file omitted a trailing section present in canonical:

- `## 2026-03-19 Tweet intelligence and automation expansion`
  - Top-tweet intelligence for hook/keyword/hashtag selection
  - Domain-separated hook memory (geopolitics, tech, defence, news, business, finance)
  - Manual activation requirement for own-profile backend services
  - Platinum/Diamond positioning for own-profile services
  - Extension manual reply/screenshot/media tool expectations
  - Full SaaS workflow support without requiring X UI

## Verification method
- `wc -l "MEGA_PROJECT_PROMPT.md" "MEGA_PROJECT_PROMPT (2).md"`
- `diff -u "MEGA_PROJECT_PROMPT.md" "MEGA_PROJECT_PROMPT (2).md"`

## Post-reconciliation policy
Use `docs/prompts/replyforgeai-master-prompt.md` as the canonical prompt source of truth.
Keep `MEGA_PROJECT_PROMPT.md` only as a redirect stub for older references.
