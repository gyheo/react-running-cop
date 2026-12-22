"use client";

import Link from "next/link";
import { getUnrecordedRaces, type RaceEntry } from "../records/race-entry";
import { useRecordsStore } from "../records/records-store";

function RaceCard({ race }: { race: RaceEntry }) {
  const details = [
    { label: "일시", value: race.date },
    { label: "종목", value: race.category },
    { label: "주최", value: race.organizer },
  ].filter((detail) => detail.value);
  const recordParams = new URLSearchParams({
    raceName: race.name,
    raceDate: race.date,
    raceLocation: race.location,
    raceCategory: race.category,
    raceOrganizer: race.organizer,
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
        {race.name}
      </h2>
      <p className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
        <span aria-hidden="true" className="text-emerald-600">
          ●
        </span>
        {race.location || "장소 정보가 없습니다."}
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

export default function RaceListClient({ races }: { races: RaceEntry[] }) {
  const { records, ready, error } = useRecordsStore();
  const visibleRaces = getUnrecordedRaces(races, records);

  return (
    <div className="space-y-5">
      {error ? (
        <p
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100"
          role="status"
        >
          {error} 대회 목록은 그대로 표시합니다.
        </p>
      ) : !ready ? (
        <p className="text-sm text-slate-500 dark:text-slate-400" role="status">
          저장된 기록을 확인하는 중입니다.
        </p>
      ) : null}
      {visibleRaces.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRaces.map((race, index) => (
            <li key={`${race.name}-${race.date}-${race.location}-${index}`}>
              <RaceCard race={race} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          {races.length > 0 && ready
            ? "현재 페이지의 대회는 모두 개인 기록에 저장되어 있습니다. 개인 기록에서 삭제하면 다시 표시됩니다."
            : "표시할 대회 정보가 없습니다."}
        </p>
      )}
    </div>
  );
}