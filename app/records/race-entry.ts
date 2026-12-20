export type RaceEntry = {
  name: string;
  date: string;
  location: string;
  category: string;
  organizer: string;
};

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