import type { RaceEntry } from "./race-entry";

export type RunningRecord = {
  id: string;
  date: string;
  distanceKm: number;
  durationSeconds: number;
  memo: string;
  race?: RaceEntry;
  raceOrigin?: RaceEntry;
};

export const RECORDS_STORAGE_KEY = "pace-running-records-v1";

type RecordStorage = Pick<Storage, "getItem" | "setItem">;

function isValidRaceEntry(value: unknown): value is RaceEntry {
  if (!value || typeof value !== "object") {
    return false;
  }

  const race = value as Partial<RaceEntry>;
  return (
    typeof race.name === "string" &&
    race.name.trim().length > 0 &&
    race.name.length <= 240 &&
    typeof race.date === "string" &&
    race.date.length <= 240 &&
    typeof race.location === "string" &&
    race.location.length <= 240 &&
    typeof race.category === "string" &&
    race.category.length <= 240 &&
    typeof race.organizer === "string" &&
    race.organizer.length <= 240
  );
}

export function isValidRecordDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isRunningRecord(value: unknown): value is RunningRecord {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Partial<RunningRecord>;
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.date === "string" &&
    isValidRecordDate(record.date) &&
    typeof record.distanceKm === "number" &&
    Number.isFinite(record.distanceKm) &&
    record.distanceKm > 0 &&
    record.distanceKm <= 500 &&
    typeof record.durationSeconds === "number" &&
    Number.isSafeInteger(record.durationSeconds) &&
    record.durationSeconds > 0 &&
    record.durationSeconds <= 359999 &&
    typeof record.memo === "string" &&
    record.memo.length <= 240 &&
    (record.race === undefined || isValidRaceEntry(record.race)) &&
    (record.raceOrigin === undefined || isValidRaceEntry(record.raceOrigin))
  );
}

export function sortRecords(records: RunningRecord[]) {
  return [...records].sort(
    (first, second) =>
      second.date.localeCompare(first.date) || first.id.localeCompare(second.id),
  );
}

export function getAveragePaceSeconds(
  records: readonly Pick<RunningRecord, "distanceKm" | "durationSeconds">[],
) {
  const totalDistance = records.reduce((sum, record) => sum + record.distanceKm, 0);
  if (totalDistance === 0) {
    return null;
  }

  const totalDuration = records.reduce((sum, record) => sum + record.durationSeconds, 0);
  return Math.round(totalDuration / totalDistance);
}

export function parseRecords(serialized: string | null): RunningRecord[] {
  if (serialized === null) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("저장된 기록을 읽을 수 없습니다.");
  }

  if (
    !Array.isArray(parsed) ||
    !parsed.every(isRunningRecord) ||
    new Set(parsed.map((record) => record.id)).size !== parsed.length
  ) {
    throw new Error("저장된 기록 형식이 올바르지 않습니다.");
  }

  return sortRecords(parsed);
}

export function readRecords(storage: RecordStorage) {
  return parseRecords(storage.getItem(RECORDS_STORAGE_KEY));
}

export function writeRecords(storage: RecordStorage, records: RunningRecord[]) {
  if (
    !records.every(isRunningRecord) ||
    new Set(records.map((record) => record.id)).size !== records.length
  ) {
    throw new Error("기록 형식이 올바르지 않습니다.");
  }

  storage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(sortRecords(records)));
}

export function upsertRecord(records: RunningRecord[], nextRecord: RunningRecord) {
  if (!isRunningRecord(nextRecord)) {
    throw new Error("기록 형식이 올바르지 않습니다.");
  }

  const existingIndex = records.findIndex((record) => record.id === nextRecord.id);
  if (existingIndex < 0) {
    return sortRecords([...records, nextRecord]);
  }

  return sortRecords(
    records.map((record) => (record.id === nextRecord.id ? nextRecord : record)),
  );
}

export function removeRecord(records: RunningRecord[], id: string) {
  return records.filter((record) => record.id !== id);
}
