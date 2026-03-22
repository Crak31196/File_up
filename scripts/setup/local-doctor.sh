#!/usr/bin/env bash
set -euo pipefail

VERIFY_MODE="${VERIFY_MODE:-${1:-fast}}"

require_cmd() {
  local cmd="$1"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "[FAIL] Missing required command: $cmd" >&2
    exit 1
  fi
  echo "[OK] Found command: $cmd"
}

check_compose_runtime() {
  if docker compose version >/dev/null 2>&1; then
    echo "[OK] Compose runtime: docker compose"
    return
  fi

  if command -v docker-compose >/dev/null 2>&1; then
    echo "[OK] Compose runtime: docker-compose"
    return
  fi

  if command -v podman >/dev/null 2>&1 && podman compose version >/dev/null 2>&1; then
    echo "[OK] Compose runtime: podman compose"
    return
  fi

  echo "[FAIL] No compose runtime found (docker compose, docker-compose, podman compose)." >&2
  exit 1
}

check_image_runtime() {
  if command -v podman >/dev/null 2>&1; then
    echo "[OK] Image runtime: podman"
    return
  fi

  if command -v docker >/dev/null 2>&1; then
    echo "[OK] Image runtime: docker"
    return
  fi

  echo "[FAIL] No image runtime found (podman or docker)." >&2
  exit 1
}

if [[ "$VERIFY_MODE" != "fast" && "$VERIFY_MODE" != "full" ]]; then
  echo "Usage: VERIFY_MODE={fast|full} $0 [fast|full]" >&2
  exit 1
fi

require_cmd pnpm
require_cmd curl
require_cmd lsof
check_compose_runtime

if [[ "$VERIFY_MODE" == "full" ]]; then
  check_image_runtime
fi

echo "Local doctor checks passed (mode=$VERIFY_MODE)."
