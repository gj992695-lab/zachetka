#!/bin/bash
# Сборка: исходники (_src/app.js, _src/app.css — правим ТОЛЬКО их) -> минифицированные app.<hash>.js/css в корне.
# Папка _src не публикуется (GitHub Pages/Jekyll пропускает папки с "_").
set -e
cd "$(dirname "$0")/.."
T=/tmp/ltbuild; mkdir -p $T
[ -x $T/node_modules/.bin/terser ] || (cd $T && npm i -s terser@5 lightningcss-cli@1 >/dev/null 2>&1)
B=$T/node_modules/.bin
node --check _src/app.js
$B/terser _src/app.js -c passes=2,keep_fargs=true -m --ecma 2020 -o $T/app.js
$B/lightningcss --minify _src/app.css -o $T/app.css
for ext in js css; do
  OLD=$(ls app.*.$ext); H=$(sha1sum $T/app.$ext | cut -c1-6); NEW=app.$H.$ext
  if [ "$OLD" != "$NEW" ]; then git rm -q "$OLD" 2>/dev/null || rm -f "$OLD"; cp $T/app.$ext $NEW
    grep -rl --include=*.html --include=*.js --include=*.json "$OLD" . | grep -v "^./_src/" | xargs -r sed -i "s/$OLD/$NEW/g"; fi
done
V=$(date +%s%N | sha1sum | cut -c1-6); sed -i "s/const V='[0-9a-f]*'/const V='$V'/" sw.js
ls -la app.*.js app.*.css
