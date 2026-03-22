#!/usr/bin/env bash
set -euo pipefail

API_URL="${API_URL:-http://localhost:4010}"
WEB_URL="${WEB_URL:-http://localhost:3020}"

fail() {
  echo "[FAIL] $1" >&2
  exit 1
}

check_http_200() {
  local name="$1"
  local url="$2"
  local code
  code="$(curl -s -o /tmp/replyforgeai-smoke.out -w "%{http_code}" "$url")"
  [[ "$code" == "200" ]] || fail "$name returned HTTP $code"
  echo "[OK] $name"
}

check_http_400() {
  local name="$1"
  local cmd="$2"
  local code
  code="$(eval "$cmd" )"
  [[ "$code" == "400" ]] || fail "$name returned HTTP $code"
  echo "[OK] $name"
}

check_http_200 "API health" "$API_URL/health"
check_http_200 "API plans" "$API_URL/api/v1/plans"

code_generate="$(curl -s -o /tmp/replyforgeai-smoke.out -w "%{http_code}" \
  -X POST "$API_URL/api/v1/content/reply/generate" \
  -H "Content-Type: application/json" \
  -H "x-user-id: user_dev" \
  -d '{"context":{"postText":"Shipping beats waiting."},"personaOverride":{"tone":"professional","audience":"builders"}}')"
[[ "$code_generate" == "200" ]] || fail "Generate endpoint returned HTTP $code_generate"
echo "[OK] Protected generate"

grep -q 'replies' /tmp/replyforgeai-smoke.out || fail "Generate response missing replies"

code_score="$(curl -s -o /tmp/replyforgeai-smoke.out -w "%{http_code}" \
  -X POST "$API_URL/api/v1/scoring/reply" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer user_dev" \
  -d '{"context":{"postText":"Shipping beats waiting."},"draftReply":"Momentum compounds.","personaOverride":{"tone":"professional","audience":"builders"}}')"
[[ "$code_score" == "200" ]] || fail "Score endpoint returned HTTP $code_score"
echo "[OK] Protected scoring"

grep -q 'overallScore' /tmp/replyforgeai-smoke.out || fail "Score response missing overallScore"

check_http_400 "Webhook missing signature path" "curl -s -o /tmp/replyforgeai-smoke.out -w \"%{http_code}\" -X POST '$API_URL/api/v1/billing/webhook' -H 'Content-Type: application/json' -d '{\"id\":\"evt_test\",\"type\":\"charge.failed\",\"data\":{\"object\":{}}}'"

check_http_200 "Web pricing page" "$WEB_URL/pricing"

echo "All smoke tests passed."
