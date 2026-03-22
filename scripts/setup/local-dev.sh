#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

API_PORT="${API_PORT:-4010}"
WEB_PORT="${WEB_PORT:-3020}"

export NEXT_PUBLIC_SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-https://example.supabase.co}"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY:-test}"
export SUPABASE_SERVICE_KEY="${SUPABASE_SERVICE_KEY:-test}"
export STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY:-sk_test_dummy}"
export STRIPE_WEBHOOK_SECRET="${STRIPE_WEBHOOK_SECRET:-whsec_dummy}"
export AI_PROVIDER="${AI_PROVIDER:-mock}"

cleanup() {
  jobs -p | xargs -r kill >/dev/null 2>&1 || true
}
trap cleanup EXIT INT TERM

lsof -ti:"$API_PORT" | xargs -r kill -9 >/dev/null 2>&1 || true
lsof -ti:"$WEB_PORT" | xargs -r kill -9 >/dev/null 2>&1 || true

(
  cd "$ROOT_DIR/apps/api"
  PORT="$API_PORT" pnpm dev
) &

(
  cd "$ROOT_DIR/apps/web"
  NEXT_PUBLIC_API_URL="http://localhost:${API_PORT}" pnpm dev -p "$WEB_PORT"
) &

wait
