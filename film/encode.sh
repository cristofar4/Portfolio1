#!/bin/bash
# finished frames + soundtrack -> the website's files (../public/film) and full-quality files for sharing (out/)
# encode.sh [site folder] [what: share web loop poster]   VER="wide tall" picks the cuts
cd "$(dirname "$0")"; S=${1:-../public/film}; shift; W=${*:-share web loop poster}; VER=${VER:-wide tall}; mkdir -p "$S"; FF="nice -n 5 ffmpeg -hide_banner -loglevel error -y"
C="in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int"      # jpeg pictures -> video colours
T="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart"
src(){ echo "-framerate 30 -start_number 0 -i cut/$1/%05d.jpg"; }
for v in $VER; do python3 edit.py $v || exit 1; done                       # the finished frames, in film order
has(){ [[ " $W " == *" $1 "* ]]; }
CALM=$([ "$(id -u)" = 0 ] && command -v setpriv >/dev/null && echo "setpriv --bounding-set=-sys_nice")   # run as root, the AV1 encoder would push every other program aside
if has share; then for v in $VER; do
  $FF $(src $v) -i snd/$v.wav -vf "scale=$C,format=yuv420p" -c:v libx264 -preset medium -refs 4 -profile:v high -level:v 4.1 -crf 21.5 -maxrate 10M -bufsize 20M -g 60 $T -c:a aac -b:a 256k -shortest \
    -metadata title="Chris. Websites that move." -metadata comment="Music: Escape Velocity by Scott Buckley, released under CC-BY 4.0. www.scottbuckley.com.au" out/chris-film-$v.mp4 & done; wait; fi
# for the page: a light modern file (AV1) and an ordinary one (H.264) of each cut
if has web; then for v in $VER; do
  if [ $v = wide ]; then A="scale=$C,format=yuv420p10le"; AQ="-preset 5 -crf 36"; AB=128k; H="scale=1600:900:$C,format=yuv420p"; HQ="-crf 26 -maxrate 4.5M -bufsize 9M -level:v 4.0"; HB=160k
  else A="scale=720:1280:$C,format=yuv420p"; AQ="-preset 4 -crf 35"; AB=112k; H="scale=720:1280:$C,format=yuv420p"; HQ="-crf 26 -maxrate 3.5M -bufsize 7M -level:v 3.1"; HB=128k; fi
  $CALM $FF $(src $v) -i snd/$v.wav -vf "$A" -c:v libsvtav1 $AQ -g 150 -svtav1-params "tune=0:film-grain=8:film-grain-denoise=1:lp=2" $T -c:a libopus -b:a $AB -shortest "$S/chris-$v-av1.mp4" 2>/dev/null &
  $FF $(src $v) -i snd/$v.wav -vf "$H" -c:v libx264 -threads 2 -preset slower -refs 4 -profile:v high $HQ -g 150 -tune film $T -c:a aac -b:a $HB -shortest "$S/chris-$v.mp4" & wait; done; fi
# the silent loop behind the play button, made of moments without words at the bottom, where the page's own text sits. Each piece is "first frame:length"
LOOP=${LOOP:-"600:45 1152:11 1174:11 1196:11 1219:11 1241:10 750:28 2295:45 1026:22 2625:45 1290:30 2821:24"}
if has loop; then for v in $VER; do
  n=0; I=""; F=""; L=""; for p in $LOOP; do I="$I -framerate 30 -start_number ${p%:*} -t 4 -i cut/$v/%05d.jpg"; F="$F[$n:v]trim=end_frame=${p#*:},setpts=PTS-STARTPTS[c$n];"; L="$L[c$n]"; n=$((n+1)); done
  s=$([ $v = wide ] && echo 1120:630 || echo 540:960); $FF $I -filter_complex "$F${L}concat=n=$n:v=1,scale=$s:$C,format=yuv420p[o]" -map "[o]" -c:v libx264 -preset slower -refs 4 -profile:v high -crf 29 -g 90 $T -an "$S/loop-$v.mp4" & done; wait; fi
if has poster; then for v in $VER; do $FF -i cut/$v/${P:-00600}.jpg -vf "scale=$([ $v = wide ] && echo 1600:900 || echo 720:1280):flags=lanczos" -c:v libwebp -quality 82 "$S/poster-$v.webp"; done; fi
ls -la "$S" out/*.mp4 2>/dev/null
for f in "$S"/*.mp4 out/*.mp4; do [ -f "$f" ] && ! ffprobe -v error "$f" 2>/dev/null && echo "BROKEN, make it again: $f" && bad=1; done; exit ${bad:-0}
