#!/usr/bin/env bash
# Smoke-test the live tutor after the Cloudflare settings are in.
# Usage: bash scripts/jee_tutor_smoke.sh https://choomba.site
set -euo pipefail
SITE="${1:-https://choomba.site}"
echo "1) Is the tutor switched on?"
curl -s "$SITE/api/jee/tutor"; echo
for LANG in en hi ta; do
  echo; echo "2) Lesson in $LANG (written, then reviewed: 40-120 s)..."
  curl -sN -X POST "$SITE/api/jee/tutor" -H 'content-type: application/json' \
    -d "{\"mode\":\"lesson\",\"lang\":\"$LANG\",\"q\":\"A ball is thrown at 20 m/s at 45 degrees. Find its range (g = 10 m/s^2).\"}" \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const ev=s.trim().split("\n").filter(Boolean).map(l=>JSON.parse(l));console.log("stages:",ev.filter(e=>e.t==="stage").map(e=>e.s).join(" > "));const j=ev.find(e=>e.t==="done")||ev.at(-1);if(!j.ok){console.log("FAIL",j);process.exit(1)}const L=j.lesson;console.log("title:",L.title,"| answer:",L.answer,"(expect 40 m) | verified:",j.verified,"| steps:",L.steps.length,"| check:",!!L.check,"| left today:",j.left);console.log("first lines:",L.steps.slice(0,4).join(" / "))})'
done
