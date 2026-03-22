# Reply Score Algorithm

## Objective
Score each content candidate on a 0–100 scale so ReplyForgeAI can rank, explain, and optimize outputs before they are posted.

## Weighted formula
```txt
ReplyScore =
  HookScore * 0.18 +
  RelevanceScore * 0.20 +
  ClarityScore * 0.10 +
  EngagementScore * 0.16 +
  OriginalityScore * 0.08 +
  ToneFitScore * 0.10 +
  PersonaFitScore * 0.07 +
  SafetyScore * 0.06 +
  FactIntegrityScore * 0.03 +
  ActionabilityScore * 0.02
```

## Dimensions
### HookScore
Measures whether the opening line creates attention, tension, curiosity, or punch.

### RelevanceScore
Measures how directly the candidate addresses the source tweet or conversation context.

### ClarityScore
Measures readability, brevity, and ease of processing.

### EngagementScore
Estimates likelihood of reactions such as likes, replies, reposts, or quote tweets.

### OriginalityScore
Penalizes obvious template phrasing and rewards fresh framing.

### ToneFitScore
Measures fit to the requested tone mode.

### PersonaFitScore
Measures fit to the saved persona profile and the user’s historical voice.

### SafetyScore
Penalizes spam, harassment, risky provocation, and platform-health issues.

### FactIntegrityScore
Checks whether factual claims are appropriately supported or softened.

### ActionabilityScore
Measures whether the candidate invites productive interaction or next-step engagement.

## Decision thresholds
- 0–44 — reject
- 45–64 — needs_optimization
- 65–79 — good
- 80–100 — excellent

## Optimization loop
The recommended loop is:
```txt
generate 3 drafts → score all → optimize top 2 → re-score → return best 2 or 3
```

## Notes
- keep the model explanation strict and structured
- do not let the scoring prompt silently rewrite content
- the long-term moat is a calibrated predictive layer on top of the rubric score
