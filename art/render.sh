#!/bin/sh
set -eu
export XDG_CACHE_HOME="$PWD/art/bakes/cache"
mkdir -p "$XDG_CACHE_HOME"
blender -b -t 4 --factory-startup --python-exit-code 1 -P art/machine.py
for f in art/bakes/*.png; do
 convert "$f" -quality 92 "src/bakes/$(basename "$f" .png).webp"
done
