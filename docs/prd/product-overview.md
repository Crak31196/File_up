# Product Overview

## Product thesis
ReplyForgeAI is a backend-first X creator operating system focused on **performance improvement**, not just content generation.
The core moat is the combination of:
- generation
- scoring
- optimization
- memory
- analytics
- automation
- topic-specific hook intelligence

## Primary user outcomes
Users should feel:
- they create better replies and tweets faster
- they can see why one option is stronger than another
- the system learns their voice and what performs best
- growth suggestions are grounded in actual performance data
- automation never feels reckless or unsafe
- topic-domain hooks, keywords, and hashtags get smarter over time

## Core pillars
1. **Reply Score Engine** — predictive scoring and structured rationale
2. **Auto-Optimize Loop** — generate → score → improve → re-score
3. **What Worked Learning System** — creator-specific memory from real outcomes
4. **Topic Hook Intelligence** — per-domain hook, keyword, and hashtag memory
5. **Trend Radar** — timely, low-saturation content opportunities
6. **Smart Automation** — rule-based workflows with approval and safety gates
7. **Persona Engine** — reusable voice profiles and style rules
8. **Visual Content Engine** — images, meme workflows, thread visuals
9. **Growth Dashboard** — explainable analytics and weekly AI summaries
10. **A/B Testing Engine** — compare variants before and after posting
11. **Trust Layer** — spam, toxicity, repetition, and account-risk controls

## Topic intelligence workflow
For tweet generation, the system should:
- analyze the creator's old tweets
- identify best-performing tweets and strongest openings
- store domain-specific hook memory for topics like geopolitics, tech, defence, and news
- decide which hooks, keywords, and hashtags should be reused or rotated next time
- avoid overusing the same opening style repeatedly

## Access model for X integration
ReplyForgeAI should support permissions progressively.

### Level 1 — assisted mode
- read profile basics allowed by scope
- analyze tweets
- generate drafts
- user manually posts

### Level 2 — limited automation mode
- post tweets and replies
- schedule approved content
- sync performance data as allowed by scope
- run own-profile engagement services when activated manually

### Level 3 — full automation mode
- rule-based auto-reply and auto-post
- trend-triggered thread drafts
- AI-generated images for content workflows
- own-profile reply, like, and repost services in the background
- strict kill switch, velocity caps, audit logs, and approval modes

## Extension and SaaS surfaces
### Browser extension
- manual AI replies
- screenshot tools
- media download tools
- quick manual approval for suggested actions

### Web app / SaaS workspace
- end-to-end workflows without opening X directly
- hook library and topic learning dashboards
- automation controls and run history
- content generation, experiments, analytics, and billing

## Why backend-first matters
The extension must remain a thin client.
High-value logic should stay in the backend:
- prompt packs
- scoring rubrics
- optimization strategies
- trend ranking logic
- topic hook memory
- plan enforcement
- safety policies
- automation rules
- account analysis
- learning summaries

## Reliability rules
- every risky automation path must support dry-run mode
- platform-facing actions need audit logs
- prompt injection defenses are mandatory
- quotas are enforced server-side only
- model routing is policy-driven, not embedded in the extension
- background services run only when the user activates them

## AI coding ergonomics
The repo is intentionally modular so AI coding assistants can:
- read only the touched module
- avoid giant files
- follow consistent naming
- reuse shared schemas, types, and route catalogs
