cd @WORK@
for x in "$@"; do IFS=: read s sc sp <<< "$x"; v/bin/python shots.py $s 0:99:1 $sc $sp $PWD/out/ 2>&1 | grep --line-buffered -E "^R|Error:|Traceback" ; done; echo DONE "$@"
