import Link from "next/link";

export default function RaceHeader() {
  return (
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
  );
}