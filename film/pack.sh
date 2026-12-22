#!/bin/bash
# the numbered pictures -> footage/*.mp4. Run it after filming the websites again.
cd "$(dirname "$0")"; mkdir -p footage
for d in plates/*/ cap/folio/c[wt]-*/; do
  [ "$d" = plates/tour/ ] && continue
  n=$(basename "$d"); nice -n 15 ffmpeg -loglevel error -y -threads 1 -framerate 30 -start_number 1 -i "$d/%03d.jpg" -c:v libsvtav1 -preset 7 -crf 24 -svtav1-params lp=1 -pix_fmt yuv420p10le "footage/$n.mp4" 2>/dev/null; echo "$n $(du -k "footage/$n.mp4" | cut -f1) KB"
done
$([ -x env/bin/python ] && echo env/bin/python || echo python3) layers.py pack      # the portfolio tour, filmed in layers
