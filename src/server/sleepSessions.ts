/**
 * Two devices worn at once (say a Fitbit and an Amazfit, or a band plus a phone) report the same night twice.
 * Counting both inflates sleep totals and trend averages, so overlapping sessions collapse to one.
 * Originals stay stored; this only decides which record the scoring pipeline reads.
 */
type Sleep = { id: string; startTs: number; endTs: number; isMain: boolean; processed: boolean; stagesStatus: string | null };

/** Share of the shorter session that must fall inside the other for the two to be the same sleep. */
const SAME_SLEEP_OVERLAP = 0.5;

export function sameSleep(a: Sleep, b: Sleep): boolean {
  const overlap = Math.min(a.endTs, b.endTs) - Math.max(a.startTs, b.startTs);
  return overlap > 0 && overlap >= SAME_SLEEP_OVERLAP * Math.min(a.endTs - a.startTs, b.endTs - b.startTs);
}

/** Best record first: processed, then staged, then flagged main, then longest, then id (stable for any page order). */
const rank = (a: Sleep, b: Sleep) =>
  Number(b.processed) - Number(a.processed) ||
  Number(b.stagesStatus === "SUCCEEDED") - Number(a.stagesStatus === "SUCCEEDED") ||
  Number(b.isMain) - Number(a.isMain) ||
  b.endTs - b.startTs - (a.endTs - a.startTs) ||
  (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** One session per sleep. The kept record inherits `isMain` when any duplicate it replaced was the main sleep. */
export function uniqueSleep<T extends Sleep>(rows: T[]): T[] {
  const kept: T[] = [];
  for (const row of [...rows].sort(rank)) {
    const twin = kept.findIndex((other) => sameSleep(row, other));
    if (twin === -1) kept.push(row);
    else if (row.isMain && !kept[twin].isMain) kept[twin] = { ...kept[twin], isMain: true };
  }
  return kept.sort((a, b) => a.startTs - b.startTs || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
