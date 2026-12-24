// Capacity-Scarcity Ladder: cost-plus bid, pass when no valid bid.
// cost = 3*size; pass if size > capacity or ceiling <= cost.
// else compute scarcity pct, bid = cost+1+floor((room-1)*pct/100),
// seat-2 discount: if seat==2 and bid>cost+1 then bid--.
// Clamp to [cost+1, ceiling]. Fully deterministic, no random/clock.

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'fs';
import { join } from 'path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Deterministic: sort file list so multi-file runs produce stable output
const inFiles = readdirSync(inputDir).filter(f => f.endsWith('.in')).sort();

for (const inFile of inFiles) {
  const base = inFile.slice(0, -3); // strip .in
  const inPath = join(inputDir, base + '.in');
  const outPath = join(outputDir, base + '.out');

  const lines = readFileSync(inPath, 'utf-8').trimEnd().split('\n');
  // Line 1: N (just the number of orders)
  const N = Number(lines[0].trim());

  const out = [];

  for (let i = 0; i < N; i++) {
    const data = lines[i + 1].trim().split(/\s+/);
    const order = Number(data[0]);
    const size  = Number(data[1]);
    const ceiling = Number(data[2]);
    const capacity = Number(data[3]);
    const seat = Number(data[4]);

    const cost = 3 * size;

    // Pass when size exceeds capacity or ceiling can't cover cost
    if (size > capacity || ceiling <= cost) {
      out.push('pass');
      continue;
    }

    // Bid computation
    const room = ceiling - cost;
    const ordersLeft = 31 - order;

    let pct;
    if (order >= 26) {
      pct = 10;
    } else if (capacity * 2 <= ordersLeft) {
      pct = 70;  // capacity very scarce vs orders left: bid high, preserve capacity
    } else if (capacity <= ordersLeft) {
      pct = 55;
    } else if (capacity <= ordersLeft * 2) {
      pct = 35;
    } else {
      pct = 20;  // capacity abundant: bid low to win
    }

    let bid = cost + 1 + Math.floor((room - 1) * pct / 100);

    // Seat-2 micro-adjustment: undercut in 2nd position
    if (seat === 2 && bid > cost + 1) {
      bid--;
    }

    // Clamp to valid range
    bid = Math.max(cost + 1, Math.min(ceiling, bid));

    out.push(String(bid));
  }

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outPath, out.join('\n') + '\n', 'utf-8');
}
