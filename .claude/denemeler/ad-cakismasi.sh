#!/bin/sh
# index.html'deki bütün js/ dosyalarını birleştirip ortak kapsamda aynı adın iki kez tanımlanmadığını denetler
cd "$(dirname "$0")/../.." || exit 1; T=$(mktemp --suffix=.js)
for f in $(grep -o 'src="js/[^"]*"' index.html | cut -d'"' -f2); do sed "s/^'use strict';//" "$f"; echo; done > "$T"
node --check "$T" && echo "ad çakışması yok"; rm "$T"
