#!/bin/sh
# yolları baştan üretir: sağ, sol, yumuşatma, veri dosyaları. IS=çalışma klasörü (z.pkl cek.py ile üretilir)
cd "$(dirname "$0")"; for w in ust alt; do (python3 $w.py > /tmp/dm_$w.txt 2>&1 && python3 sol.py $w > /tmp/dm_${w}_sol.txt 2>&1 && { python3 duz.py $w R > /tmp/duz_${w}_R.txt 2>&1 & python3 duz.py $w L > /tmp/duz_${w}_L.txt 2>&1 & wait; }) & done; wait; python3 yaz.py
