#!/usr/bin/env bash
# Run Playwright e2e scripts in Docker (never launch the Chrome app — see ~/.claude/CLAUDE.md).
# Usage: tests/run-e2e.sh tests/e2e/smoke.mjs [more.mjs ...]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="${E2E_CACHE:-$HOME/.cache/portal-e2e}"
mkdir -p "$CACHE"
docker run --rm -v "$ROOT:/site:ro" -v "$CACHE:/w" mcr.microsoft.com/playwright:v1.57.0-noble bash -c '
  set -e
  cd /w; [ -d node_modules/playwright ] || npm i -s playwright@1.57.0 >/dev/null 2>&1
  rm -rf /w/t; cp -r /site/tests /w/t
  (python3 /site/tests/tools/serve.py /site >/dev/null 2>&1 &)
  for i in 1 2 3 4 5 6 7 8 9 10; do curl -sf http://localhost:8080/ >/dev/null && break; sleep 0.3; done
  rc=0; for f in "$@"; do echo "== $f"; node "/w/t/${f#tests/}" || rc=1; done; exit $rc
' _ "$@"
