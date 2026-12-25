# SHOT:frames ... previews, 4 at a time
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'x={}; v/bin/python shots.py ${x%%:*} ${x##*:} ${SC:-.34} 5 $PWD/pv/ 2>&1 | grep -E "^R |Error|line [0-9]|angle|ear" | grep -v CUEW'
