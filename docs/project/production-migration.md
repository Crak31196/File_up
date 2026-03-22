# ReplyForgeAI Production Migration Plan

## Tech Stack Upgrade

**Current**: Node.js HTTP server + Next.js + Local/Mock + In-memory state
**Target**: Enterprise services with real data persistence and monetization

### Service Mapping

| Component | Current | Target | Status |
|---|---|---|---|
| **Backend** | Node.js HTTP | Supabase (PostgreSQL) | ⏳ |
| **Auth** | Mock JWT | Clerk | ⏳ |
| **Database** | In-memory stubs | Supabase PostgreSQL | ⏳ |
| **Cache/Sessions** | In-memory | Upstash Redis | ⏳ |
| **Payments** | N/A | Stripe | ⏳ |
| **Transactional Email** | N/A | Resend | ⏳ |
| **Vector Embeddings** | N/A | Pinecone | ⏳ |
| **Analytics** | N/A | PostHog | ⏳ |
| **Error Tracking** | N/A | Sentry | ⏳ |
| **Frontend Deploy** | `next dev` locally | Vercel | ⏳ |
| **Domain/DNS** | localhost | Namecheap + Cloudflare | ⏳ |
| **AI Models** | OpenAI + Mock | OpenAI + Claude API | ⏳ |

---

## Phased Implementation Roadmap

### Phase 1: Auth & Session Layer (Critical Path)
- [ ] Clerk authentication setup
- [ ] Session persistence in Upstash Redis
- [ ] Migration of JWT token logic to Clerk
- [ ] Update web app login flow
- [ ] Update extension authentication

### Phase 2: Database & State Persistence
- [ ] Supabase project setup + PostgreSQL migrations
- [ ] Migrate from .types.ts stubs to Supabase tables:
  - `users` (sync with Clerk)
  - `user_profiles`
  - `personas`
  - `generation_requests`
  - `score_results`
  - `optimization_runs`
  - `saved_replies`
  - `connected_accounts` (for X integration)
  - `api_keys`
- [ ] Update RepliesService to read/write from Supabase
- [ ] Add Prisma or similar ORM for type safety

### Phase 3: Payments & Subscriptions
- [ ] Stripe integration for subscription management
- [ ] Webhook handlers for customer.subscription.updated / charge.paid
- [ ] Entitlements checking middleware
- [ ] Pricing page + upgrade flows in Next.js web
- [ ] Billing dashboard (invoices, payment methods, etc.)

### Phase 4: Vector Embeddings & AI Memory
- [ ] Pinecone namespace setup (one per user)
- [ ] Integration with GenerateService to store embeddings of generated replies
- [ ] "What Worked" learning system — query similar high-scoring replies
- [ ] Persona Engine — embeddings of user's past behavior patterns

### Phase 5: Observability & Analytics
- [ ] PostHog integration in web app (track user actions)
- [ ] PostHog integration in API (track endpoint usage, response times)
- [ ] Sentry error tracking in API and web app
- [ ] Dashboards for key metrics (DAU, subscription conversion, etc.)

### Phase 6: Email & Notifications
- [ ] Resend template setup for welcome, password reset, billing notifications
- [ ] Trigger logic in API (e.g., new user signup → welcome email)
- [ ] Email verification flow

### Phase 7: Deployment & Infrastructure
- [ ] Vercel project linked to GitHub
- [ ] Environment variables configured (Clerk, Stripe, Supabase, etc.)
- [ ] GitHub Actions updated for Vercel deployment
- [ ] Cloudflare DNS + DDoS protection for custom domain
- [ ] Production API deployment (Node.js on a VPS or Supabase Functions?)

---

## Environment Variables (All Phases)

```bash
# Auth (Clerk)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...

# Database (Supabase)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJa...
SUPABASE_SERVICE_KEY=eyJa...

# Cache (Upstash Redis)
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# Payments (Stripe)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (Resend)
RESEND_API_KEY=re_...

# Vector DB (Pinecone)
PINECONE_API_KEY=...
PINECONE_ENVIRONMENT=us-...

# Analytics (PostHog)
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://...

# Error Tracking (Sentry)
NEXT_PUBLIC_SENTRY_DSN=https://...
SENTRY_AUTH_TOKEN=...

# AI Models
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Domain
NEXT_PUBLIC_API_URL=https://api.replyforgeai.com
```

---

## Quick Wins (Start Here)

1. **Add Clerk login page** — Replace mock JWT with real OAuth/passthrough auth
2. **Add Stripe price/checkout button** — Display pricing, link to Stripe checkout
3. **Add Sentry error handler** — Wire up error boundary in Next.js
4. **Add PostHog pageview tracking** — Track user navigation patterns
5. **Add Resend welcome email** — Send on first user signup via Clerk webhook

---

## Dependency Changes

### Add to `packages/` as shared modules:
- `@replyforgeai/supabase-client` — Supabase queries (reusable across web + API)
- `@replyforgeai/stripe-client` — Stripe API interactions
- `@replyforgeai/pinecone-client` — Vector embeddings
- `@replyforgeai/observability` — Sentry + PostHog setup

### npm packages to install:
```bash
@clerk/nextjs           # Auth in web  
@supabase/supabase-js   # Supabase client
prisma @prisma/client   # PostgreSQL ORM (optional but recommended)
stripe                  # Stripe SDK
resend                  # Resend SDK
@pinecone-database/pinecone  # Vector DB SDK
posthog                 # Analytics SDK
@sentry/nextjs          # Error tracking for Next.js
@sentry/node            # Error tracking for Node.js
upstash-redis          # Redis client
```

---

## Success Criteria

- [ ] Users can sign up via Clerk (email or Google OAuth)
- [ ] Business logic reads from Supabase (not in-memory)
- [ ] Stripe webhook syncs subscription status to `users.subscription_tier`
- [ ] API respects entitlements (rate limits based on tier)
- [ ] Errors are captured in Sentry dashboard
- [ ] User actions tracked in PostHog (cohorts, funnels, retention)
- [ ] Generated replies stored + vectorized in Pinecone
- [ ] CI/CD deploys web to Vercel on push

---

## Which phase to start with?

**Recommendation**: Start with **Phase 1 (Clerk Auth)** → **Phase 2 (Supabase)** → **Phase 3 (Stripe)**. These unlock the core product monetization flow.

The rest (vector DB, analytics, email) can follow once the core user + billing loop is solid.

