#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

API_TAG="${API_TAG:-replyforgeai-api:local}"
WEB_TAG="${WEB_TAG:-replyforgeai-web:local}"

if command -v podman >/dev/null 2>&1; then
	podman build -f apps/api/Dockerfile -t "$API_TAG" .
	podman build -f apps/web/Dockerfile -t "$WEB_TAG" .
elif command -v docker >/dev/null 2>&1; then
	docker build -f apps/api/Dockerfile -t "$API_TAG" .
	docker build -f apps/web/Dockerfile -t "$WEB_TAG" .
else
	echo "No container runtime found. Install docker or podman." >&2
	exit 1
fi

echo "Built images: $API_TAG, $WEB_TAG"
