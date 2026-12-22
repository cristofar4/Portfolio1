#!/bin/bash
# full.sh wide|tall : every frame of one version, two workers, can be stopped and started again.
# The numbers are scene time x 30; edit.py says which scenes there are
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g) SKIP=1 LPT=2
if [ "$1" = wide ]; then W=1920 H=1080; else W=1080 H=1920; fi
go(){ for try in 1 2 3; do node render.js out/$1 $2 $3 1 "$4" "$1-$5" >> out/$1-$5.log 2>&1 && break; echo "try $try ended early" >> out/$1-$5.log; sleep 2; done; }
go $1 $W $H "${2:--240..1319}" a & go $1 $W $H "${3:-1320..1919,3000..3479,3600..4079}" b & wait
echo "$1 frames: $(ls out/$1/*.jpg | wc -l)"
