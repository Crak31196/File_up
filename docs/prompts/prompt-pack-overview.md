# Prompt Pack Overview

## Prompt families
```txt
packages/prompts/src/
  scoring/
  optimization/
  generation/
  persona/
  memory/
  intelligence/
  automation/
  system/
  shared/
```

## Scoring prompts
- `scoring/system.txt`
- `scoring/reply-score.txt`
- `scoring/tweet-score.txt`
- `scoring/thread-score.txt`
- `scoring/fact-integrity.txt`
- `scoring/safety-risk.txt`

## Optimization prompts
- `optimization/system.txt`
- `optimization/reply-optimize.txt`
- `optimization/tweet-optimize.txt`
- `optimization/thread-optimize.txt`
- `optimization/grammar-correction.txt`
- `optimization/tone-rewrite.txt`

## Generation prompts
- `generation/reply-generate.txt`
- `generation/tweet-generate.txt`
- `generation/tweet-learning-generate.txt`
- `generation/quote-generate.txt`
- `generation/thread-generate.txt`
- `generation/manual-reply-assist.txt`

## Intelligence prompts
- `intelligence/hook-intelligence.txt`
- `intelligence/topic-classifier.txt`
- `intelligence/hashtag-recommender.txt`

## Persona, memory, and automation prompts
- `persona/persona-injection.txt`
- `memory/summarize-performance.txt`
- `memory/summarize-changes.txt`
- `memory/hook-memory-summarize.txt`
- `automation/own-profile-engagement.txt`
- `automation/manual-approval-summary.txt`

## Rules
- keep prompts task-specific
- do not let scoring prompts rewrite content
- make every prompt schema-backed when possible
- use structured JSON outputs for score and optimization tasks
- separate trusted instructions from untrusted tweet content
- keep topic hook memory and automation prompts server-side only
