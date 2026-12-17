#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if command -v node >/dev/null 2>&1; then
  exec node tools/serve.mjs
fi

if command -v python3 >/dev/null 2>&1; then
  echo "Open http://127.0.0.1:8765/ in your browser."
  exec python3 -m http.server 8765 --bind 127.0.0.1
fi

if command -v python >/dev/null 2>&1; then
  echo "Open http://127.0.0.1:8765/ in your browser."
  exec python -m http.server 8765 --bind 127.0.0.1
fi

echo "Could not find Node.js or Python 3."
echo "Install Node.js from https://nodejs.org/ or open index.html directly."
exit 1
