# Auth and Session Design

## Recommendations
- access token + rotating refresh token model
- hash refresh tokens before storage
- bind sessions to device metadata where practical
- support explicit revoke on logout
- require re-auth for critical billing or automation permission changes
