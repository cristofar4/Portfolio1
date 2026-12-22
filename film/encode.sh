#!/bin/bash
# finished frames + soundtrack -> the website's files (../public/film) and full-quality files for sharing (out/)
# encode.sh [site folder] [what: share|web|loop|poster ...]
cd "$(dirname "$0")"; S=${1:-../public/film}; shift; W=${*:-share web loop poster}; mkdir -p "$S"; FF="ffmpeg -hide_banner -loglevel error -y"
C="in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int"      # jpeg pictures -> video colours
T="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart"
src(){ echo "-framerate 30 -start_number 0 -i out/$1/%05d.jpg"; }
has(){ [[ " $W " == *" $1 "* ]]; }
if has share; then for v in wide tall; do
  $FF $(src $v) -i snd/$v.wav -vf "scale=$C,format=yuv420p" -c:v libx264 -preset slow -crf 18 -maxrate 12M -bufsize 24M -g 60 $T -c:a aac -b:a 256k -shortest out/chris-film-$v.mp4 & done; wait; fi
if has web; then
  $FF $(src wide) -i snd/wide.wav -vf "scale=$C,format=yuv420p10le" -c:v libsvtav1 -preset 5 -crf 35 -g 150 -svtav1-params "tune=0:film-grain=8:film-grain-denoise=1:lp=2" $T -c:a libopus -b:a 128k -shortest "$S/chris-wide-av1.mp4" 2>/dev/null &
  $FF $(src tall) -i snd/tall.wav -vf "scale=720:1280:$C,format=yuv420p" -c:v libsvtav1 -preset 4 -crf 34 -g 150 -svtav1-params "tune=0:film-grain=8:film-grain-denoise=1:lp=2" $T -c:a libopus -b:a 112k -shortest "$S/chris-tall-av1.mp4" 2>/dev/null & wait
  $FF $(src wide) -i snd/wide.wav -vf "scale=1280:720:$C,format=yuv420p" -c:v libx264 -preset slower -crf 25.5 -maxrate 4M -bufsize 8M -g 150 -tune film $T -c:a aac -b:a 160k -shortest "$S/chris-wide.mp4" &
  $FF $(src tall) -i snd/tall.wav -vf "scale=720:1280:$C,format=yuv420p" -c:v libx264 -preset slower -crf 26 -maxrate 3.5M -bufsize 7M -g 150 -tune film $T -c:a aac -b:a 128k -shortest "$S/chris-tall.mp4" & wait
fi
# the silent loop behind the play button: first frame and length of each piece
LOOP=${LOOP:-"540:45 720:45 975:45 1105:45 1260:60 1935:45"}
if has loop; then for v in wide tall; do
  n=0; F=""; L=""; for p in $LOOP; do a=${p%:*}; F="$F[0:v]trim=start_frame=$a:end_frame=$((a+${p#*:})),setpts=PTS-STARTPTS[c$n];"; L="$L[c$n]"; n=$((n+1)); done
  s=$([ $v = wide ] && echo 1120:630 || echo 540:960); $FF $(src $v) -filter_complex "$F${L}concat=n=$n:v=1,scale=$s:$C,format=yuv420p[o]" -map "[o]" -c:v libx264 -preset slower -crf 28 -g 90 $T -an "$S/loop-$v.mp4" & done; wait; fi
if has poster; then $FF -i out/wide/${PW:-00560}.jpg -vf scale=1600:900:flags=lanczos -c:v libwebp -quality 82 "$S/poster-wide.webp"; $FF -i out/tall/${PT:-00560}.jpg -vf scale=720:1280:flags=lanczos -c:v libwebp -quality 80 "$S/poster-tall.webp"; fi
ls -la "$S" out/*.mp4 2>/dev/null
