// Shared scoring vectors: the inputs and results of the pure Recovery scorer, written to
// docs/fixtures/scoring-vectors.json so the on-device app (pulse-mobile) can run the same cases and prove it scores
// the same data the same way (issue #80). To regenerate after an intended change: UPDATE_VECTORS=1 pnpm test vectors.
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { band, recovery } from "./recovery";

const FILE = path.join(import.meta.dirname, "../../../docs/fixtures/scoring-vectors.json");
const r6 = (x: number | null) => (x === null ? null : Math.round(x * 1e6) / 1e6);

const cases = [
  { hrv: 60, rhr: 55, sleepPerf: 0.85, skinTempDev: null },
  { hrv: 75, rhr: 50, sleepPerf: 0.95, skinTempDev: 0.2 },
  { hrv: 42, rhr: 62, sleepPerf: 0.6, skinTempDev: 0.9 },
  { hrv: 60, rhr: null, sleepPerf: null, skinTempDev: null },
  { hrv: 33, rhr: 68, sleepPerf: 0.94, skinTempDev: null },
].map((input) => {
  const score = recovery({ ...input, hrvBaseline: { mean: 60, spread: 8 }, rhrBaseline: { mean: 55, spread: 4 } });
  return { input, hrvBaseline: { mean: 60, spread: 8 }, rhrBaseline: { mean: 55, spread: 4 }, recovery: r6(score), band: score === null ? null : band(score) };
});

it("the pure Recovery scorer matches the shared vectors", () => {
  const actual = JSON.stringify({ recovery: cases }, null, 2) + "\n";
  if (process.env.UPDATE_VECTORS) fs.writeFileSync(FILE, actual);
  expect(actual).toBe(fs.readFileSync(FILE, "utf8"));
});
