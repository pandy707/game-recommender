#!/bin/sh
# Usage: sh tools/art-shot.sh m1-01 [t]   -> writes tools/out/<id>.png (a 3x3 grid of the 9 pictures at 2x)
id="$1"; t="${2:-0.8}"; here="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"
mkdir -p "$(dirname "$0")/out"
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
  --user-data-dir="$TEMP/edge-art-$id" --window-size=1960,1200 --virtual-time-budget=4000 \
  --screenshot="$here/out/$id.png" "file:///$here/art-preview.html?id=$id&t=$t" >/dev/null 2>&1
echo "$here/out/$id.png"
