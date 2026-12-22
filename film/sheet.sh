#!/bin/bash
# sheet.sh <label> <frames> [w h q cols tilew]  quick look: small frames on one sheet
n=$1; f="$2"; w=${3:-768}; h=${4:-432}; q=${5:-.5}; c=${6:-3}; tw=${7:-640}
cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; rm -rf look/$n; timeout 600 node render.js look/$n $w $h $q "$f" $n | grep -v "avg" ; $([ -x env/bin/python ] && echo env/bin/python || echo python3) tile.py look/$n.jpg $c $tw look/$n/*.jpg
