#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required to update the roster." >&2
  echo "Install it from https://nodejs.org/ and try again." >&2
  exit 1
fi

echo "Refreshing Global/JP/KR/TW release data, Chibi 2 artwork and portraits from GameTora..."
echo "This can take a couple of minutes."
echo

node tools/scrape.mjs

if ! bash tools/crop-chibis.sh; then
  echo
  echo "Warning: chibi artwork could not be cropped."
  echo "Install ImageMagick (magick or convert) and run tools/crop-chibis.sh again."
fi

echo
echo "Done. Reload the app in your browser to see the new characters."
