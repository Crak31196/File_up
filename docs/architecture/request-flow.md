# Request Flow

## Generate reply with optimization
1. extension captures source tweet text
2. API validates request and resolves plan
3. persona and recent memory are retrieved
4. content generation model creates draft candidates
5. scoring model produces structured breakdowns
6. optimization model improves the strongest candidates
7. final ranked variants are returned
8. usage and memory events are recorded

## Automation run
1. scheduler or trigger fires rule
2. safety score and permission state are checked
3. plan entitlements and daily caps are rechecked
4. candidate content is generated and scored
5. rule decides between draft-only, approval-required, or auto-post
6. audit log and automation run record are written
