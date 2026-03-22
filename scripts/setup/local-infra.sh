#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

ACTION="${1:-up}"
STACK="${STACK:-core}"

compose() {
  if docker compose version >/dev/null 2>&1; then
    docker compose "$@"
    return
  fi

  if command -v docker-compose >/dev/null 2>&1; then
    docker-compose "$@"
    return
  fi

  if command -v podman >/dev/null 2>&1 && podman compose version >/dev/null 2>&1; then
    podman compose "$@"
    return
  fi

  echo "No compose runtime found. Install docker compose plugin or podman-compose." >&2
  exit 1
}

case "$ACTION" in
  up)
    if [[ "$STACK" == "full" ]]; then
      compose up -d --build
    else
      compose up -d postgres redis
    fi
    ;;
  down)
    if [[ "$STACK" == "full" ]]; then
      compose down --remove-orphans
    else
      compose stop postgres redis >/dev/null 2>&1 || true
      compose rm -f postgres redis >/dev/null 2>&1 || true
    fi
    ;;
  ps)
    compose ps
    ;;
  logs)
    compose logs -f --tail=150
    ;;
  *)
    echo "Usage: $0 {up|down|ps|logs}" >&2
    exit 1
    ;;
esac
