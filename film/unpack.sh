#!/bin/bash
# footage/*.mp4 -> the numbered pictures the scenes read (about 500 MB, not kept in git)
cd "$(dirname "$0")"
for f in footage/*.mp4; do
  n=$(basename "$f" .mp4); case $n in cw-*|ct-*) d=cap/folio/$n;; *) d=plates/$n;; esac
  mkdir -p "$d"; ffmpeg -loglevel error -y -i "$f" -start_number 1 -q:v 2 "$d/%03d.jpg" && echo "$n: $(ls "$d" | wc -l) pictures"
done
$([ -x env/bin/python ] && echo env/bin/python || echo python3) layers.py unpack      # the portfolio tour, filmed in layers
