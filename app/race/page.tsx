import "server-only";

import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import RaceHeader from "@/app/components/race/race-header";
import RaceListClient from "@/app/components/race/race-list-client";
import RaceLoading from "@/app/components/race/race-loading";
import RacePaginationComponent from "@/app/components/race/race-pagination";
import type { RaceEntry } from "../records/race-entry";

type RaceRecord = Record<string, unknown>;
type RaceSearchParams = { [key: string]: string | string[] | undefined };

const RACE_API_URL =
  "https://api.odcloud.kr/api/15138980/v1/uddi:eedc77c5-a56b-4e77-9c1d-9396fa9cc1d3";
const PAGE_SIZE = 9;
const API_ERROR_MESSAGE =
  "대회 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";

function isRecord(value: unknown): value is RaceRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getDisplayValue(record: RaceRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return null;
}

function parsePageNumber(value: string | string[] | undefined) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return 1;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

async function getRaces(page: number): Promise<{
  races: RaceRecord[];
  totalCount: number;
  error: string | null;
}> {
  await connection();

  const serviceKey = process.env.ODCLOUD_SERVICE_KEY;

  if (!serviceKey) {
    return {
      races: [],
      totalCount: 0,
      error: "서버 환경 변수 ODCLOUD_SERVICE_KEY를 설정해 주세요.",
    };
  }

  try {
    const url = new URL(RACE_API_URL);
    url.searchParams.set("serviceKey", serviceKey);
    url.searchParams.set("page", String(page));
    url.searchParams.set("perPage", String(PAGE_SIZE));

    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      return { races: [], totalCount: 0, error: API_ERROR_MESSAGE };
    }

    const payload: unknown = await response.json();

    if (
      !isRecord(payload) ||
      !Array.isArray(payload.data) ||
      !Number.isSafeInteger(payload.totalCount) ||
      (payload.totalCount as number) < 0
    ) {
      return { races: [], totalCount: 0, error: API_ERROR_MESSAGE };
    }

    return {
      races: payload.data.filter(isRecord),
      totalCount: payload.totalCount as number,
      error: null,
    };
  } catch {
    return { races: [], totalCount: 0, error: API_ERROR_MESSAGE };
  }
}

function RacePagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  return <RacePaginationComponent currentPage={currentPage} totalPages={totalPages} />;
}

async function RaceList({
  searchParams,
}: {
  searchParams: Promise<RaceSearchParams>;
}) {
  const params = await searchParams;
  const currentPage = parsePageNumber(params.page);
  const { races, totalCount, error } = await getRaces(currentPage);

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100"
      >
        {error}
      </p>
    );
  }

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const requestedPageIsOutOfRange = totalPages > 0 && currentPage > totalPages;
  const raceEntries: RaceEntry[] = races.map((race) => ({
    name: getDisplayValue(race, ["대회명", "행사명"]) ?? "이름 미등록 대회",
    date: getDisplayValue(race, ["대회일시", "대회일자", "개최일", "대회기간"]) ?? "",
    location: getDisplayValue(race, ["대회장소", "개최장소", "장소"]) ?? "",
    category: getDisplayValue(race, ["대회종목", "종목", "종목구분"]) ?? "",
    organizer: getDisplayValue(race, ["주최기관", "주최", "주관기관", "주관"]) ?? "",
  }));

  return (
    <div className="space-y-8">
      {requestedPageIsOutOfRange && (
        <p
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100"
        >
          요청한 페이지에 대회가 없습니다. 마지막 페이지인 {totalPages}페이지로
          이동해 주세요.
          <Link
            className="ml-2 font-semibold underline underline-offset-2"
            href={`/race?page=${totalPages}`}
            prefetch={false}
          >
            마지막 페이지 보기
          </Link>
        </p>
      )}
      <RaceListClient races={raceEntries} />
      {(totalPages > 1 || requestedPageIsOutOfRange) && (
        <RacePagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </div>
  );
}

function RaceListFallback() {
  return <RaceLoading />;
}

export default function RacePage({
  searchParams,
}: {
  searchParams: Promise<RaceSearchParams>;
}) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-8">
      <section className="mx-auto max-w-6xl">
        <RaceHeader />
        <Suspense fallback={<RaceListFallback />}>
          <RaceList searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
