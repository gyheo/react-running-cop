import type { RunningRecord } from "@/app/records/record-storage";

export default function RecordList({
  records,
  storageReady,
  onEdit,
  onDelete,
  formatDate,
  formatDuration,
  formatPace,
}: {
  records: RunningRecord[];
  storageReady: boolean;
  onEdit: (record: RunningRecord) => void;
  onDelete: (id: string) => void;
  formatDate: (value: string) => string;
  formatDuration: (seconds: number) => string;
  formatPace: (record: RunningRecord) => string;
}) {
  if (storageReady && records.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
        <p aria-hidden="true" className="text-3xl">
          🏃
        </p>
        <h3 className="mt-4 font-semibold">첫 러닝 기록을 남겨보세요</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          저장한 기록은 이 브라우저에서 다시 확인할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {records.map((record) => (
        <li
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
          key={record.id}
        >
          <article aria-label={`${formatDate(record.date)} 러닝 기록`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {formatDate(record.date)}
                </p>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-2xl font-bold tracking-tight">
                  {record.distanceKm.toLocaleString("ko-KR", { maximumFractionDigits: 2 })} km
                  {record.race?.name ? (
                    <span className="text-base font-semibold text-emerald-800 dark:text-emerald-300">
                      {record.race.name}
                    </span>
                  ) : null}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  aria-label={`${formatDate(record.date)} 기록 수정`}
                  className="rounded-full border border-slate-300 px-3 py-2 text-sm font-medium transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:hover:text-emerald-400"
                  disabled={!storageReady}
                  onClick={() => onEdit(record)}
                  type="button"
                >
                  수정
                </button>
                <button
                  aria-label={`${formatDate(record.date)} 기록 삭제`}
                  className="rounded-full border border-slate-300 px-3 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-500 dark:border-slate-700 dark:text-rose-300"
                  disabled={!storageReady}
                  onClick={() => onDelete(record.id)}
                  type="button"
                >
                  삭제
                </button>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">걸린 시간</dt>
                <dd className="mt-1 font-semibold tabular-nums">
                  {formatDuration(record.durationSeconds)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">평균 페이스</dt>
                <dd className="mt-1 font-semibold tabular-nums">{formatPace(record)} /km</dd>
              </div>
            </dl>
            {record.race ? (
              <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 dark:border-emerald-950 dark:bg-emerald-950">
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  대회 기록
                </p>
                <p className="mt-1 font-semibold">{record.race.name}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {[
                    record.race.date,
                    record.race.location,
                    record.race.category,
                    record.race.organizer,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            ) : null}
            {record.memo ? (
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-300">
                {record.memo}
              </p>
            ) : null}
          </article>
        </li>
      ))}
    </ul>
  );
}