#!/bin/bash
# Проверка, что сборка на сайте получена именно из текущих частей _src
set -e
cd "$(dirname "$0")/.."; L() { ls app[1-9].*.js app[1-9].*.css scene.*.js vl.*.js vl.*.css | sort | tr '\n' ' '; }
A=$(L); ./_src/build.sh >/dev/null; B=$(L)
[ "$A" = "$B" ] && echo "Сборка совпадает: $A" || { echo "Забыли собрать сайт: на сайте $A, из частей $B"; exit 1; }
