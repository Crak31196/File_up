# Prompt Versioning

## Versioning rules
- each prompt key maps to a semantic version or monotonic integer version
- prompt text changes must create a `prompt_versions` row
- major prompt changes should also create a changelog or memory entry
- rollouts should support canary evaluation where possible

## Suggested prompt keys
- reply.generate
- reply.score
- reply.optimize
- tweet.generate
- quote.generate
- thread.generate
- thread.score
- factcheck.review
- grammar.correct
- memory.summarize_performance
