#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

VERIFY_MODE="${VERIFY_MODE:-${1:-fast}}"
API_PORT="${API_PORT:-4010}"
WEB_PORT="${WEB_PORT:-3020}"
API_URL="http://localhost:${API_PORT}"
WEB_URL="http://localhost:${WEB_PORT}"

export NEXT_PUBLIC_SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-https://example.supabase.co}"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY:-test}"
export SUPABASE_SERVICE_KEY="${SUPABASE_SERVICE_KEY:-test}"
export STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY:-sk_test_dummy}"
export STRIPE_WEBHOOK_SECRET="${STRIPE_WEBHOOK_SECRET:-whsec_dummy}"
export AI_PROVIDER="${AI_PROVIDER:-mock}"

API_PID=""
WEB_PID=""
VERIFY_FAILED=0

print_failure_context() {
  echo "[DEBUG] local verify failed; collecting context..." >&2
  echo "[DEBUG] API log tail:" >&2
  tail -n 80 /tmp/replyforgeai-api.log >&2 || true
  echo "[DEBUG] Web log tail:" >&2
  tail -n 80 /tmp/replyforgeai-web.log >&2 || true
  echo "[DEBUG] Infra status:" >&2
  STACK=core bash scripts/setup/local-infra.sh ps >&2 || true
}

wait_for_200() {
  local name="$1"
  local url="$2"

  for _ in $(seq 1 60); do
    if [[ "$(curl -s -o /dev/null -w "%{http_code}" "$url")" == "200" ]]; then
      echo "[READY] $name"
      return 0
    fi
    sleep 1
  done

  echo "[FAIL] Timed out waiting for $name at $url" >&2
  return 1
}

cleanup() {
  if [[ "$VERIFY_FAILED" == "1" ]]; then
    print_failure_context
  fi

  if [[ -n "$API_PID" ]]; then
    kill "$API_PID" >/dev/null 2>&1 || true
  fi
  if [[ -n "$WEB_PID" ]]; then
    kill "$WEB_PID" >/dev/null 2>&1 || true
  fi

  STACK=core bash scripts/setup/local-infra.sh down >/dev/null 2>&1 || true
}
trap cleanup EXIT INT TERM
trap 'VERIFY_FAILED=1' ERR

if [[ "$VERIFY_MODE" != "fast" && "$VERIFY_MODE" != "full" ]]; then
  echo "Usage: VERIFY_MODE={fast|full} $0 [fast|full]" >&2
  exit 1
fi

if [[ "$VERIFY_MODE" == "full" ]]; then
  echo "[STEP] Building API/Web images before local verify"
  bash scripts/deploy/build-images.sh
fi

bash scripts/setup/local-doctor.sh "$VERIFY_MODE"

lsof -ti:"$API_PORT" | xargs -r kill -9 >/dev/null 2>&1 || true
lsof -ti:"$WEB_PORT" | xargs -r kill -9 >/dev/null 2>&1 || true

STACK=core bash scripts/setup/local-infra.sh up

(
  cd "$ROOT_DIR/apps/api"
  PORT="$API_PORT" pnpm dev
) >/tmp/replyforgeai-api.log 2>&1 &
API_PID="$!"

(
  cd "$ROOT_DIR/apps/web"
  NEXT_PUBLIC_API_URL="$API_URL" pnpm dev -p "$WEB_PORT"
) >/tmp/replyforgeai-web.log 2>&1 &
WEB_PID="$!"

wait_for_200 "API health" "$API_URL/health"
wait_for_200 "Web pricing" "$WEB_URL/pricing"

API_URL="$API_URL" WEB_URL="$WEB_URL" bash scripts/setup/local-smoke.sh

echo "Local verify completed successfully (mode=$VERIFY_MODE)."
