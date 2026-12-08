import { describe, expect, it } from "vitest";
import { sameSleep, uniqueSleep } from "./sleepSessions";

const H = 3600;
const s = (id: string, from: number, to: number, over: Partial<{ isMain: boolean; processed: boolean; stagesStatus: string | null }> = {}) => ({
  id, startTs: from * H, endTs: to * H, isMain: false, processed: true, stagesStatus: null as string | null, ...over,
});

describe("uniqueSleep", () => {
  it("collapses two devices reporting the same night to one session", () => {
    const fitbit = s("fitbit", 22, 31, { isMain: true, stagesStatus: "SUCCEEDED" });
    const amazfit = s("amazfit", 23, 30.5, { isMain: true });
    expect(uniqueSleep([amazfit, fitbit]).map((x) => x.id)).toEqual(["fitbit"]);
  });

  it("prefers the processed, staged record over a longer raw one", () => {
    const raw = s("raw", 22, 33, { processed: false });
    const staged = s("staged", 23, 31, { stagesStatus: "SUCCEEDED" });
    expect(uniqueSleep([raw, staged]).map((x) => x.id)).toEqual(["staged"]);
  });

  it("hands the main flag to the kept record when the dropped twin was the main sleep", () => {
    const main = s("main", 22, 31, { isMain: true, processed: false });
    const staged = s("staged", 23, 31, { stagesStatus: "SUCCEEDED" });
    const [only] = uniqueSleep([main, staged]);
    expect(only.id).toBe("staged");
    expect(only.isMain).toBe(true);
  });

  it("keeps a nap apart from the night", () => {
    const night = s("night", 22, 31, { isMain: true });
    const nap = s("nap", 37, 38);
    expect(uniqueSleep([nap, night]).map((x) => x.id)).toEqual(["night", "nap"]);
  });

  it("is the same whatever order the API returned", () => {
    const a = s("a", 22, 31, { isMain: true });
    const b = s("b", 22.5, 30);
    expect(uniqueSleep([a, b])).toEqual(uniqueSleep([b, a]));
  });

  it("does not merge sessions that only touch", () => {
    expect(sameSleep(s("a", 0, 7), s("b", 7, 10))).toBe(false);
  });
});
