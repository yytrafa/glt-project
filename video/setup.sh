#!/usr/bin/env bash
# Rebuilds the video studio in a work folder outside the repo: bash video/setup.sh [folder]
# Safe to run again: finished steps are skipped. Needs about 3 GB of disk.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); REPO=$(dirname "$HERE"); W=${1:-${GLT_VIDEO:-$HOME/glt-video}}
mkdir -p "$W"/{tex,app,voice,ov,out,pv,f,lists/mhd}; W=$(cd "$W" && pwd); cd "$W"
for f in "$HERE"/tools/*; do t=$W/$(basename "$f"); [ -e "$t" ] || sed "s#@WORK@#$W#g; s#@REPO@#$REPO#g" "$f" > "$t"; done
for f in "$HERE"/tex/*.png; do [ -e "tex/$(basename "$f")" ] || cp "$f" tex/; done
get() { [ -s "$2" ] || { curl -fsSL --retry 3 -o "$2.part" "$1" && mv "$2.part" "$2"; }; }
sum() { echo "$1  $2" | sha256sum -c --quiet -; }
repo() { [ -e "$2/.done" ] && return; rm -rf "$2"; git init -q "$2"; git -C "$2" fetch -q --depth 1 ${5:+--filter=blob:none} "https://github.com/$1" "$3"; git -C "$2" remote add origin "https://github.com/$1"; git -C "$2" config remote.origin.promisor true; git -C "$2" checkout -q "$3" -- "${@:4}"; touch "$2/.done"; }
[ -d "$REPO/node_modules/playwright" ] || (cd "$REPO" && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --silent)
pids=()
( [ -x v/bin/python ] || python3 -m venv v; v/bin/pip -q --disable-pip-version-check install bpy==5.3.1 numpy pillow kokoro-onnx soundfile fonttools brotli ) & pids+=($!)
( repo makehumancommunity/mpfb2 mpfb 30c159e4632ce72a6c0c6ec9650987cf432608cc src/mpfb/data ) & pids+=($!)
( repo una-dinosauria/cmu-mocap cmu 09a07f54f3bbb58797325f009282d0b2048a2871 data/124/124_03.bvh data/124/124_04.bvh data/141/141_21.bvh data/006/06_13.bvh data/014/14_06.bvh ) & pids+=($!)
( get https://registry.npmjs.org/makehuman-data/-/makehuman-data-0.0.2.tgz mhd.tgz; sum 86f5d0072e2701031f8bb71606d9b948fc82ccca36a304661b0a46395b9d9e5e mhd.tgz; [ -d lists/mhd/package ] || tar xzf mhd.tgz -C lists/mhd ) & pids+=($!)
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
( get $B/kokoro-v1.0.onnx voice/m.onnx; sum 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5 voice/m.onnx; get $B/voices-v1.0.bin voice/voices.bin ) & pids+=($!)
for p in "${pids[@]}"; do wait "$p"; done
if [ ! -s f/bc.ttf ]; then
  get https://registry.npmjs.org/@fontsource/barlow-condensed/-/barlow-condensed-5.2.8.tgz f/b.tgz; tar xzf f/b.tgz -C f
  v/bin/python -c "from fontTools.ttLib import TTFont;import glob;f=TTFont(glob.glob('f/package/files/barlow-condensed-latin-800-normal.woff2')[0]);f.flavor=None;f.save('f/bc.ttf')"
fi
echo "ready: $W"
