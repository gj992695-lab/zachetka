#!/bin/bash
# Сборка блокнота: nb.<hash>.js (редактор) и nbx.<hash>.js (экспорт PDF/Word/ZIP, грузится по требованию)
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm i --no-audit --no-fund >/dev/null
OUT=../../
for pair in "nb:src/index.js" "nbx:src/xindex.js"; do
  n=${pair%%:*}; e=${pair#*:}
  node_modules/.bin/esbuild "$e" --bundle --minify --format=iife --target=es2020 --legal-comments=none --loader:.ttf=base64 --define:process.env.NODE_ENV='"production"' --outfile=/tmp/$n.js --log-level=warning
  H=$(sha1sum /tmp/$n.js | cut -c1-6); NEW=$n.$H.js
  OLD=$(cd $OUT && ls $n.*.js 2>/dev/null | grep -E "^$n\.[0-9a-f]{6}\.js$" | grep -v "^nb.236e17.js$" || true)
  if [ "$OLD" != "$NEW" ]; then
    for o in $OLD; do (cd $OUT && (git rm -q "$o" 2>/dev/null || rm -f "$o")); done
    cp /tmp/$n.js $OUT$NEW
    for o in $OLD; do grep -rl "$o" ../js/*.js 2>/dev/null | xargs -r sed -i "s/$o/$NEW/g"; done
  fi
  echo "$NEW $(wc -c < /tmp/$n.js) bytes, gzip $(gzip -9c /tmp/$n.js | wc -c)"
done
