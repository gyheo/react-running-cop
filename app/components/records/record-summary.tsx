export default function RecordSummary({
  count,
  totalDistance,
  averagePace,
}: {
  count: number;
  totalDistance: number;
  averagePace: string;
}) {
  return (
    <div className="grid grid-cols-3 gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-center dark:bg-emerald-950 sm:gap-5">
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">총 횟수</p>
        <p className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200 sm:text-2xl">
          {count}회
        </p>
      </div>
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">총 거리</p>
        <p className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200 sm:text-2xl">
          {totalDistance.toLocaleString("ko-KR", { maximumFractionDigits: 2 })} km
        </p>
      </div>
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">평균 페이스</p>
        <p className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200 sm:text-2xl">
          {averagePace}
          <span className="ml-1 text-xs font-medium">/km</span>
        </p>
      </div>
    </div>
  );
}