import "server-only";

import Link from "next/link";
import { connection } from "next/server";
import { Fragment, Suspense } from "react";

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

function RaceCard({ race }: { race: RaceRecord }) {
  const name = getDisplayValue(race, ["대회명", "행사명"]) ?? "이름 미등록 대회";
  const location = getDisplayValue(race, ["대회장소", "개최장소", "장소"]);
  const raceDate = getDisplayValue(race, ["대회일시", "대회일자", "개최일", "대회기간"]);
  const category = getDisplayValue(race, ["대회종목", "종목", "종목구분"]);
  const organizer = getDisplayValue(race, ["주최기관", "주최", "주관기관", "주관"]);
  const details = [
    { label: "일시", value: raceDate },
    { label: "종목", value: category },
    { label: "주최", value: organizer },
  ].filter((detail) => detail.value);
  const recordParams = new URLSearchParams({
    raceName: name,
    raceDate: raceDate ?? "",
    raceLocation: location ?? "",
    raceCategory: category ?? "",
    raceOrganizer: organizer ?? "",
  });

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex items-start justify-between gap-4">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          RUNNING EVENT
        </span>
        <span aria-hidden="true" className="text-xl text-emerald-600">
          ↗
        </span>
      </div>
      <h2 className="text-xl font-bold leading-snug text-slate-900 dark:text-white">
        {name}
      </h2>
      <p className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
        <span aria-hidden="true" className="text-emerald-600">
          ●
        </span>
        {location ?? "장소 정보가 없습니다."}
      </p>
      {details.length > 0 && (
        <dl className="mt-6 grid gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {details.map(({ label, value }) => (
            <div key={label} className="flex gap-3 text-sm">
              <dt className="w-10 shrink-0 font-medium text-slate-500 dark:text-slate-400">
                {label}
              </dt>
              <dd className="text-slate-700 dark:text-slate-200">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        href={`/records?${recordParams.toString()}`}
        prefetch={false}
      >
        이 대회 기록 추가
      </Link>
    </article>
  );
}

function RacePagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  const navigationPage = Math.min(currentPage, totalPages);
  const previousPage = navigationPage > 1 ? navigationPage - 1 : null;
  const nextPage = navigationPage < totalPages ? navigationPage + 1 : null;
  const firstVisiblePage = Math.max(1, navigationPage - 2);
  const lastVisiblePage = Math.min(totalPages, navigationPage + 2);
  const visiblePages = new Set([1, totalPages]);

  for (let page = firstVisiblePage; page <= lastVisiblePage; page += 1) {
    visiblePages.add(page);
  }

  const pages = [...visiblePages].sort((first, second) => first - second);
  const linkClassName =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";
  const activeClassName =
    "border-emerald-600 bg-emerald-600 text-white";
  const inactiveClassName =
    "border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";
  const disabledClassName =
    "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600";

  function pageLink(page: number | null, label: string, ariaLabel: string) {
    if (page === null) {
      return (
        <span
          aria-disabled="true"
          aria-label={ariaLabel}
          className={`${linkClassName} ${disabledClassName}`}
        >
          {label}
        </span>
      );
    }

    return (
      <Link
        aria-label={ariaLabel}
        className={`${linkClassName} ${inactiveClassName}`}
        href={`/race?page=${page}`}
        prefetch={false}
      >
        {label}
      </Link>
    );
  }

  return (
    <nav aria-label="대회 목록 페이지">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {pageLink(previousPage, "이전", "이전 페이지")}
        {pages.map((page, index) => (
          <Fragment key={page}>
            {index > 0 && pages[index - 1] < page - 1 && (
              <span aria-hidden="true" className="px-1 text-slate-500">
                …
              </span>
            )}
            {page === currentPage ? (
              <span
                aria-current="page"
                aria-label={`${page}페이지`}
                className={`${linkClassName} ${activeClassName}`}
              >
                {page}
              </span>
            ) : (
              <Link
                aria-label={`${page}페이지`}
                className={`${linkClassName} ${inactiveClassName}`}
                href={`/race?page=${page}`}
                prefetch={false}
              >
                {page}
              </Link>
            )}
          </Fragment>
        ))}
        {pageLink(nextPage, "다음", "다음 페이지")}
      </div>
    </nav>
  );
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
      {races.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {races.map((race, index) => (
            <li key={`${getDisplayValue(race, ["대회명"]) ?? "race"}-${index}`}>
              <RaceCard race={race} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          표시할 대회 정보가 없습니다.
        </p>
      )}
      {(totalPages > 1 || requestedPageIsOutOfRange) && (
        <RacePagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </div>
  );
}

function RaceListFallback() {
  return (
    <div
      aria-label="대회 정보를 불러오는 중입니다."
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
    >
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
        />
      ))}
    </div>
  );
}

export default function RacePage({
  searchParams,
}: {
  searchParams: Promise<RaceSearchParams>;
}) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-8">
      <section className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              Find your next finish line
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              러닝 대회
            </h1>
            <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
              전국의 러닝 대회 정보를 확인하고 다음 레이스를 준비해 보세요.
            </p>
          </div>
          <nav aria-label="주요 메뉴" className="flex flex-wrap gap-3 text-sm font-semibold">
            <Link
              className="rounded-full border border-slate-300 px-4 py-2.5 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:hover:text-emerald-400"
              href="/"
              prefetch={false}
            >
              메인 페이지
            </Link>
            <Link
              className="rounded-full border border-slate-300 px-4 py-2.5 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:hover:text-emerald-400"
              href="/records"
              prefetch={false}
            >
              개인 기록
            </Link>
          </nav>
        </header>
        <Suspense fallback={<RaceListFallback />}>
          <RaceList searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
