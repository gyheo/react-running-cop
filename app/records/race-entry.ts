export type RaceEntry = {
  name: string;
  date: string;
  location: string;
  category: string;
  organizer: string;
};

type RaceRecordReference = {
  race?: RaceEntry;
  raceOrigin?: RaceEntry;
};

export function createRaceIdentity(race: RaceEntry | undefined): RaceEntry | undefined {
  if (!race?.name.trim()) {
    return undefined;
  }

  return {
    name: race.name.trim().slice(0, 240),
    date: race.date.trim().slice(0, 240),
    location: race.location.trim().slice(0, 240),
    category: race.category.trim().slice(0, 240),
    organizer: race.organizer.trim().slice(0, 240),
  };
}

export function getStoredRaceIdentity(
  race: RaceEntry | undefined,
  raceOrigin?: RaceEntry,
) {
  if (raceOrigin) {
    return createRaceIdentity(raceOrigin);
  }

  if (
    !race ||
    ![race.date, race.location, race.category, race.organizer].some((value) => value.trim())
  ) {
    return undefined;
  }

  return createRaceIdentity(race);
}

function normalizeRaceValue(value: string) {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function raceIdentityKey(race: RaceEntry) {
  return JSON.stringify(
    [race.name, race.date, race.location, race.category, race.organizer].map(normalizeRaceValue),
  );
}

export function getUnrecordedRaces(
  races: readonly RaceEntry[],
  records: readonly RaceRecordReference[],
) {
  const recordedRaceKeys = new Set(
    records
      .map((record) => getStoredRaceIdentity(record.race, record.raceOrigin))
      .filter((race): race is RaceEntry => race !== undefined)
      .map(raceIdentityKey),
  );

  return races.filter((race) => !recordedRaceKeys.has(raceIdentityKey(race)));
}

export function createRecordRace(name: string, race?: RaceEntry): RaceEntry | undefined {
  const normalizedName = name.trim().slice(0, 240);
  if (!normalizedName) {
    return undefined;
  }

  return {
    name: normalizedName,
    date: race?.date ?? "",
    location: race?.location ?? "",
    category: race?.category ?? "",
    organizer: race?.organizer ?? "",
  };
}

const standardRecordDistances = [3, 5, 10, 21.0975, 42.195];

export function getRaceDistances(category: string) {
  const distances = new Set<number>();
  const distancePattern = /(\d+(?:[.,]\d+)?)\s*(km|㎞|k|m|킬로미터|미터)/gi;

  for (const match of category.matchAll(distancePattern)) {
    const value = Number(match[1].replace(",", "."));
    const unit = match[2].toLowerCase();
    const distance = unit === "m" || unit === "미터" ? value / 1000 : value;

    if (Number.isFinite(distance) && distance > 0 && distance <= 500) {
      distances.add(Math.round(distance * 10_000) / 10_000);
    }
  }

  if (/하프(?:\s*(?:코스|마라톤))?|half(?:[\s-]*marathon)?/i.test(category)) {
    distances.add(21.0975);
  }
  if (/풀(?:\s*(?:코스|마라톤))?|full(?:[\s-]*(?:marathon|course))?/i.test(category)) {
    distances.add(42.195);
  }

  return [...distances].sort((first, second) => first - second);
}

export function getRecordDistanceOptions(category: string, currentDistanceKm?: number) {
  const raceDistances = getRaceDistances(category);
  const distances = new Set(raceDistances.length > 0 ? raceDistances : standardRecordDistances);

  if (
    currentDistanceKm !== undefined &&
    Number.isFinite(currentDistanceKm) &&
    currentDistanceKm > 0 &&
    currentDistanceKm <= 500
  ) {
    distances.add(currentDistanceKm);
  }

  return [...distances].sort((first, second) => first - second);
}

type RaceSearchParams = { [key: string]: string | string[] | undefined };

export function readRaceEntry(params: RaceSearchParams): RaceEntry | null {
  function readValue(key: string) {
    const value = params[key];
    return typeof value === "string" ? value.trim().slice(0, 240) : "";
  }

  const name = readValue("raceName");
  if (!name) {
    return null;
  }

  return {
    name,
    date: readValue("raceDate"),
    location: readValue("raceLocation"),
    category: readValue("raceCategory"),
    organizer: readValue("raceOrganizer"),
  };
}

export function getSuggestedRecordDate(value: string) {
  const datePattern = /(\d{4})\s*(?:년|[./-])\s*(\d{1,2})\s*(?:월|[./-])\s*(\d{1,2})\s*일?/g;
  const matches = [...value.matchAll(datePattern)];

  if (matches.length !== 1) {
    return "";
  }

  const match = matches[0];
  const afterDate = value.slice(match.index + match[0].length);
  if (/^\s*[.)]?\s*(?:-|~|～|–|—|부터|에서)\s*\d/.test(afterDate)) {
    return "";
  }

  const [, year, month, day] = match;
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const [numericYear, numericMonth, numericDay] = date.split("-").map(Number);
  const parsedDate = new Date(Date.UTC(numericYear, numericMonth - 1, numericDay));
  return parsedDate.getUTCFullYear() === numericYear &&
    parsedDate.getUTCMonth() === numericMonth - 1 &&
    parsedDate.getUTCDate() === numericDay
    ? date
    : "";
}
