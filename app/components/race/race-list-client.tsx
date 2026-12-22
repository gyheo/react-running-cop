"use client";

import { getUnrecordedRaces, type RaceEntry } from "@/app/records/race-entry";
import { useRecordsStore } from "@/app/records/records-store";
import RaceCard from "./race-card";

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