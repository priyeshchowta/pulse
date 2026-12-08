# Scoring contract (server and on-device app)

Pulse has two scorers: this server (`src/core/scoring/`, driven by `src/server/pipeline/`) and the standalone
on-device app, [pulse-mobile](https://github.com/adityaongit/pulse-mobile). Issue #80 showed them disagreeing on the
same day (Recovery 75 vs 65, Strain 3.6 vs 84%). This document is the one place both must agree.

## Scales (the server's are canonical)

| Score | Scale | Notes |
|---|---|---|
| Recovery | 0-100, bands red < 34, yellow < 67, green | `band()` in `recovery.ts` |
| Strain | 0-21 | Never shown as a percent; the Strain Target is on the same 0-21 scale |
| Stress | 0-3 | The on-device app showed 0-100; convert, don't redefine |
| Sleep consistency | 0-100 % | |

## Versions

`SCORING_VERSION` (`src/server/pipeline/types.ts`) is bumped whenever any stored score can change. The on-device app
reports its own number (30 at the time of #80), which is not comparable. Until the two share one counter, compare
behaviour through the vectors below, not the version number.

## Shared vectors

`docs/fixtures/scoring-vectors.json` holds inputs and expected outputs of the pure Recovery scorer. The server
checks it in `src/core/scoring/vectors.test.ts`. The on-device app should load the same file in its test suite and
assert identical results (to 6 decimals). Regenerate only on an intended change:
`UPDATE_VECTORS=1 pnpm test vectors`.

## What still has to happen in pulse-mobile

- Match the scales above.
- Run the shared vectors in its CI.
- Collapse overlapping sleep sessions the way `src/server/sleepSessions.ts` does.
