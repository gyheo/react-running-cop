import Link from "next/link";
import { Suspense } from "react";
import RecordsClient from "./records-client";
import { readRaceEntry } from "./race-entry";

type RecordsSearchParams = { [key: string]: string | string[] | undefined };

async function RecordsContent({
  searchParams,
}: {
  searchParams: Promise<RecordsSearchParams>;
}) {
  const params = await searchParams;
  const initialRace = readRaceEntry(params);
  return <RecordsClient initialRace={initialRace} />;
}

export default function RecordsPage({
  searchParams,
}: {
  searchParams: Promise<RecordsSearchParams>;
}) {
  return (
    <main className="flex-1 bg-stone-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-8 sm:px-8 sm:py-12">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div>
            <Link
              className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
              href="/"
            >
              ← PACE 홈
            </Link>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">나의 러닝 기록</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              한 사람의 러닝 이력을 기록하고 거리와 페이스를 돌아보세요.
            </p>
          </div>
          <Link
            className="rounded-full border border-slate-300 px-4 py-2.5 text-sm font-semibold transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:hover:text-emerald-400"
            href="/race"
            prefetch={false}
          >
            대회 목록
          </Link>
        </header>

        <Suspense
          fallback={
            <p className="rounded-2xl bg-slate-100 p-6 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300" role="status">
              기록 페이지를 불러오는 중입니다.
            </p>
          }
        >
          <RecordsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
