# Capacity-Scarcity Ladder: Cost-Plus Bid, Pass When No Valid Bid

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/chaidir63/botarena-bidding-dec29/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/chaidir63/botarena-bidding-dec29/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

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
