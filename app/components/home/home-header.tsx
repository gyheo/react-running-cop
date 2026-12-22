import Link from "next/link";

export default function HomeHeader() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 py-5 dark:border-slate-800">
      <Link href="/" aria-label="페이스, 홈" className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-bold text-white"
        >
          P
        </span>
        <span>
          <span className="block text-lg font-bold tracking-tight">PACE</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            러너의 다음 한 걸음
          </span>
        </span>
      </Link>
      <nav aria-label="주요 메뉴" className="flex items-center gap-5 text-sm font-medium">
        <Link
          className="hidden text-slate-600 transition hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400 sm:inline"
          href="#prepare"
        >
          준비 가이드
        </Link>
        <Link
          className="text-slate-600 transition hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400"
          href="/records"
          prefetch={false}
        >
          개인 기록
        </Link>
        <Link
          className="rounded-full bg-slate-950 px-4 py-2.5 text-white transition hover:bg-emerald-700 dark:bg-white dark:text-slate-950 dark:hover:bg-emerald-200"
          href="/race"
          prefetch={false}
        >
          대회 목록
        </Link>
      </nav>
    </header>
  );
}