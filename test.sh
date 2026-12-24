#!/usr/bin/env bash
set -euo pipefail

KIT_DIR="$(cd "$(dirname "$0")/../botarena-bidding-dec29-kit" && pwd)"
IN_EXAMPLES="$KIT_DIR/examples/input"
TMP_A="/tmp/makefun_run_a"
TMP_B="/tmp/makefun_run_b"
rm -rf "$TMP_A" "$TMP_B"

for f in "$IN_EXAMPLES"/*.in; do
  base=$(basename "$f" .in)

  # --- Run A ---
  rm -rf "$TMP_A"; mkdir -p "$TMP_A/in" "$TMP_A/out"
  cp "$f" "$TMP_A/in/"
  MAKEFUN_INPUT_DIR="$TMP_A/in" MAKEFUN_OUTPUT_DIR="$TMP_A/out" node "$(dirname "$0")/main.mjs"

  # --- Run B (second pass for diff) ---
  rm -rf "$TMP_B"; mkdir -p "$TMP_B/in" "$TMP_B/out"
  cp "$f" "$TMP_B/in/"
  MAKEFUN_INPUT_DIR="$TMP_B/in" MAKEFUN_OUTPUT_DIR="$TMP_B/out" node "$(dirname "$0")/main.mjs"

  # Diff runs A and B (determinism check)
  if ! diff -q "$TMP_A/out" "$TMP_B/out" >/dev/null 2>&1; then
    echo "FAIL $base: non-deterministic between runs A and B"
    exit 1
  fi

  # Validate output with Python
  python3 -c "
import sys
in_path = sys.argv[1]
out_path = sys.argv[2]
with open(in_path) as fh: ilines = fh.read().strip().split('\n')
with open(out_path) as fh: olines = fh.read().strip().split('\n')
N = int(ilines[0].strip())
assert len(olines) == N, f'expected {N} lines, got {len(olines)}'
for i in range(N):
    data = ilines[i+1].strip().split()
    order, size, ceiling, capacity, seat = map(int, data)
    cost = 3 * size
    result = olines[i].strip()
    if result == 'pass':
        assert size > capacity or ceiling <= cost, \
            f'line {i+1}: pass but size={size}<=cap={capacity} and ceil={ceiling}>{cost}'
    else:
        bid = int(result)
        assert cost + 1 <= bid <= ceiling, \
            f'line {i+1}: bid={bid} not in [{cost+1},{ceiling}]'
        assert size <= capacity, \
            f'line {i+1}: bid but size={size}>capacity={capacity}'
print('OK $base')
" "$TMP_A/in/$base.in" "$TMP_A/out/$base.out"
done

echo "All examples passed."
