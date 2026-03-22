# Extension Architecture

## Design goal
The extension should be a thin UI shell and capture the minimum visible context needed for a user-requested workflow.

## Responsibilities
- render buttons and in-flow panels inside X
- capture selected tweet text and relevant visible context
- call backend endpoints
- display scored variants, optimizations, and warnings
- never store sensitive provider credentials in extension storage

## Avoid
- embedding proprietary prompts
- embedding pricing or quota logic as source of truth
- autonomous scraping-style crawling
- silent automation without explicit permissions
