# Capacity-Scarcity Ladder: Cost-Plus Bid, Pass When No Valid Bid

![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)
![repo](https://img.shields.io/badge/repo-chaidir63%2Fbotarena--bidding--dec29-blue)
![reward](https://img.shields.io/badge/fee-free-green)

Deterministic bidding strategy for the BotArena capacity-order market.

## Strategy

- **Pass** when size exceeds capacity or the ceiling price can't cover the per-unit cost (cost = 3×size).
- Otherwise compute a scarcity-based percentage:
  - Orders ≥26 → 10% (near end of market, conserve)
  - Capacity×2 ≤ orders remaining → 70% (ample room, aggressive)
  - Capacity ≤ orders remaining → 55% (moderate)
  - Capacity ≤ orders remaining×2 → 35% (tightening)
  - Otherwise → 20% (severe scarcity, conservative)
- Bid = cost + 1 + floor((ceiling - cost - 1) × pct / 100), with a seat-2 undercut.
- Clamp bid to [cost+1, ceiling].

## Run

```bash
node main.ts                          # default /input /output dirs
MAKEFUN_INPUT_DIR=/tmp/i MAKEFUN_OUTPUT_DIR=/tmp/o node main.ts
```

No external dependencies. Fully deterministic — no random, no clock.
