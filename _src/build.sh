#!/bin/bash
# Сборка: части _src/js/*.js и _src/css/*.css (правим ТОЛЬКО их) склеиваются по номерам -> минифицированные app.<hash>.js/css в корне.
# Папка _src не публикуется (GitHub Pages/Jekyll пропускает папки с "_").
set -e
cd "$(dirname "$0")/.."
T=/tmp/ltbuild; mkdir -p $T
[ -x $T/node_modules/.bin/eslint ] || (cd $T && npm i -s terser@5.51.4 lightningcss-cli@1.33.0 eslint@9.39.5 >/dev/null 2>&1)
B=$T/node_modules/.bin
cat _src/js/*.js > $T/src.js; cat _src/css/*.css > $T/src.css
node --check $T/src.js
cp _src/lint.mjs $T/eslint.config.mjs; (cd $T && $B/eslint --quiet src.js) || { echo 'Линтер нашёл ошибки, сборка остановлена'; exit 1; }
$B/terser $T/src.js -c passes=2,keep_fargs=true -m --ecma 2020 -o $T/app.js
$B/lightningcss --minify $T/src.css -o $T/app.css
for ext in js css; do
  OLD=$(ls app.*.$ext); H=$(sha1sum $T/app.$ext | cut -c1-6); NEW=app.$H.$ext
  if [ "$OLD" != "$NEW" ]; then git rm -q "$OLD" 2>/dev/null || rm -f "$OLD"; cp $T/app.$ext $NEW
    grep -rl --include=*.html --include=*.js --include=*.json "$OLD" . | grep -v "^./_src/" | xargs -r sed -i "s/$OLD/$NEW/g"; fi
done
V=$(date +%s%N | sha1sum | cut -c1-6); sed -i "s/const V='[0-9a-f]*'/const V='$V'/" sw.js
ls -la app.*.js app.*.css
