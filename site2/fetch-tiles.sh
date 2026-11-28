#!/usr/bin/env bash
# Muat turun 10 stock photo (Lorem Picsum / Unsplash) ke site2/tiles/01..10.jpg, 800x800.
# Kalau satu seed gagal, cuba seed sandaran (ipanNNb, ipanNNc).
cd "$(dirname "$0")" || exit 1
mkdir -p tiles
fail=()
for n in 01 02 03 04 05 06 07 08 09 10; do
  ok=0
  for seed in "ipan$n" "ipan${n}b" "ipan${n}c"; do
    if curl -sfL --max-time 30 -o "tiles/$n.jpg" "https://picsum.photos/seed/$seed/800/800" \
       && head -c 3 "tiles/$n.jpg" | od -An -tx1 | tr -d ' \n' | grep -q '^ffd8ff'; then
      echo "ok   $n.jpg  (seed $seed)"; ok=1; break
    fi
  done
  [ $ok = 1 ] || { echo "FAIL $n.jpg"; rm -f "tiles/$n.jpg"; fail+=("$n"); }
done
[ ${#fail[@]} = 0 ] && echo "Semua 10 foto OK." || echo "Gagal: ${fail[*]}"
