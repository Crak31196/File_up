# Secret Management

## Rules
- never store provider credentials in extension storage
- encrypt provider OAuth tokens at rest
- keep AI provider keys in server-side secret managers only
- redact secrets before writing logs or memory entries
- rotate webhook secrets and signing keys on schedule
