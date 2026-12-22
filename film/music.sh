#!/bin/bash
# "Escape Velocity" by Scott Buckley, CC BY 4.0, from the composer's own page
cd "$(dirname "$0")"; mkdir -p dl/music; P=https://www.scottbuckley.com.au/library/escape-velocity/
u=$(curl -s --max-time 60 "$P" | grep -oE 'https://www\.scottbuckley\.com\.au/[^"'"'"' ]+\.mp3' | head -1); [ -n "$u" ] || { echo "no mp3 link found on $P"; exit 1; }
curl -s --max-time 300 "$u" -o dl/music/ev.mp3 && ffmpeg -loglevel error -y -i dl/music/ev.mp3 -ar 48000 -ac 2 -c:a pcm_f32le dl/music/ev.wav && ls -la dl/music/ev.wav
