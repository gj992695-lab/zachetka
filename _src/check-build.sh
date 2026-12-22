#!/bin/bash
# Проверка, что сборка на сайте получена именно из текущих частей _src
set -e
cd "$(dirname "$0")/.."; A=$(ls app.*.js app.*.css | sort | tr '\n' ' '); ./_src/build.sh >/dev/null; B=$(ls app.*.js app.*.css | sort | tr '\n' ' ')
[ "$A" = "$B" ] && echo "Сборка совпадает: $A" || { echo "Забыли собрать сайт: на сайте $A, из частей $B"; exit 1; }
