#!/bin/bash
# Сборка: части _src/js/*.js и _src/css/*.css (правим ТОЛЬКО их) -> минифицированные файлы с хэшем в корне. Подробности — в _src/pack.mjs.
# Папка _src не публикуется (GitHub Pages/Jekyll пропускает папки с "_").
set -e
cd "$(dirname "$0")/.."
export LTB=${LTB:-/tmp/ltbuild2}; mkdir -p $LTB
[ -x $LTB/node_modules/.bin/eslint ] && [ -d $LTB/node_modules/css-tree ] || (cd $LTB && npm i -s terser@5.51.4 lightningcss-cli@1.33.0 eslint@9.39.5 acorn@8.15.0 css-tree@3.1.0 >/dev/null 2>&1)
B=$LTB/node_modules/.bin
cat _src/js/*.js > $LTB/src.js; node --check $LTB/src.js
cp _src/lint.mjs $LTB/eslint.config.mjs; (cd $LTB && $B/eslint --quiet src.js) || { echo 'Линтер нашёл ошибки, сборка остановлена'; exit 1; }
node _src/pack.mjs
