export default function RaceLoading() {
  return (
    <div
      aria-live="polite"
      className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-400"
      role="status"
    >
      <svg
        aria-hidden="true"
        className="h-14 w-14 motion-safe:animate-bounce"
        fill="none"
        viewBox="0 0 48 48"
      >
        <circle cx="29" cy="7" r="4" fill="currentColor" />
        <path
          d="m23 17 7-4 5 5-5 5 5 5m-12-11-6 7 7 5-3 10m9-17-5 8-8 1m1-14 3-5 6-1m-13 9-5 2m4 5-5 4"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
      </svg>
      <p className="font-semibold">대회 정보를 불러오는 중입니다.</p>
    </div>
  );
}