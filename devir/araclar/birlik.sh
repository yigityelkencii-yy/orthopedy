# tüm betikler tek kapsamı paylaşır: yinelenen ad ve sözdizimi denetimi
cd "$(dirname "$0")/../.."; for f in js/*.js; do node --check $f || exit 1; done
T=$(mktemp --suffix=.js); for f in veri sahne doku anatomi kafa kikirdak efekt kirik tip-kirik tip-tanim $(cd js; ls tip-*.js | grep -v "tip-kirik\|tip-tanim" | sed "s#.js##") lauge-hansen arayuz; do sed "s/^'use strict';//" js/$f.js; echo; done > $T; node --check $T && echo "betikler: ad çakışması yok"; rm $T
