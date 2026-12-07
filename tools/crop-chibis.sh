#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
DIR="${1:-$ROOT/assets/chibi}"
PADDING="${2:-2}"

if command -v magick >/dev/null 2>&1 && magick -version 2>/dev/null | grep -qi 'ImageMagick'; then
  IMAGE_MAGICK=(magick)
  IMAGE_IDENTIFY=(magick identify)
elif command -v convert >/dev/null 2>&1 && convert -version 2>/dev/null | grep -qi 'ImageMagick'; then
  IMAGE_MAGICK=(convert)
  IMAGE_IDENTIFY=(identify)
else
  echo "ImageMagick is required for chibi cropping." >&2
  echo "Install it (magick or convert) and try again." >&2
  exit 1
fi

if [ ! -d "$DIR" ]; then
  echo "Chibi directory not found: $DIR" >&2
  exit 1
fi

tmp="$(mktemp "${TMPDIR:-/tmp}/chibi-crop.XXXXXX")"
trap 'rm -f "$tmp"' EXIT

cropped=0
unchanged=0
failed=0

for file in "$DIR"/*.png; do
  [ -e "$file" ] || continue

  if ! dims=$("${IMAGE_IDENTIFY[@]}" -format "%w %h" "$file" 2>/dev/null); then
    failed=$((failed + 1))
    echo "Warning: could not inspect $file" >&2
    continue
  fi
  read -r width height <<< "$dims"

  # Bounding box of pixels with non-zero alpha. The 1px black border makes
  # the trim independent of whether the artwork touches the original edge.
  if ! bbox=$("${IMAGE_MAGICK[@]}" "$file" -alpha extract -threshold 0 -bordercolor black -border 1 -format "%@" info: 2>/dev/null); then
    failed=$((failed + 1))
    echo "Warning: could not find the chibi bounds for $file" >&2
    continue
  fi

  if [[ ! "$bbox" =~ ^([0-9]+)x([0-9]+)\+([0-9]+)\+([0-9]+)$ ]]; then
    failed=$((failed + 1))
    echo "Warning: unexpected chibi bounds for $file: $bbox" >&2
    continue
  fi

  content_width=${BASH_REMATCH[1]}
  content_height=${BASH_REMATCH[2]}
  content_x=$((BASH_REMATCH[3] - 1))
  content_y=$((BASH_REMATCH[4] - 1))

  if [ "$content_width" -eq 0 ] || [ "$content_height" -eq 0 ] || [ "$content_x" -lt 0 ] || [ "$content_y" -lt 0 ]; then
    failed=$((failed + 1))
    echo "Warning: empty chibi image: $file" >&2
    continue
  fi

  x0=$((content_x - PADDING))
  y0=$((content_y - PADDING))
  x1=$((content_x + content_width - 1 + PADDING))
  y1=$((content_y + content_height - 1 + PADDING))

  [ "$x0" -lt 0 ] && x0=0
  [ "$y0" -lt 0 ] && y0=0
  [ "$x1" -ge "$width" ] && x1=$((width - 1))
  [ "$y1" -ge "$height" ] && y1=$((height - 1))

  crop_width=$((x1 - x0 + 1))
  crop_height=$((y1 - y0 + 1))

  if [ "$x0" -eq 0 ] && [ "$y0" -eq 0 ] && [ "$crop_width" -eq "$width" ] && [ "$crop_height" -eq "$height" ]; then
    unchanged=$((unchanged + 1))
    continue
  fi

  if "${IMAGE_MAGICK[@]}" "$file" -crop "${crop_width}x${crop_height}+${x0}+${y0}" +repage PNG32:"$tmp" 2>/dev/null; then
    mv "$tmp" "$file"
    cropped=$((cropped + 1))
  else
    failed=$((failed + 1))
    echo "Warning: could not crop $file" >&2
  fi
done

echo "Chibi crop complete: $cropped cropped, $unchanged unchanged, $failed failed."
if [ "$failed" -gt 0 ]; then
  exit 1
fi
