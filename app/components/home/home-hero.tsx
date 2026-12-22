import Link from "next/link";

export default function HomeHero() {
  return (
    <section
      aria-labelledby="home-title"
      className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24"
    >
      <div>
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
          RUN YOUR NEXT STORY
        </p>
        <h1
          className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
          id="home-title"
        >
          러너를 위한
          <br />
          <span className="text-emerald-700 dark:text-emerald-400">
            다음 출발선을 찾아보세요
          </span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
          달리기를 좋아하는 당신의 다음 목표를 응원합니다. 참가하고 싶은 대회를 살펴보고, 나만의
          페이스로 준비를 시작해 보세요.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            href="/race"
            prefetch={false}
          >
            대회 찾아보기
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            className="inline-flex h-12 items-center justify-center rounded-full border border-slate-300 px-6 text-sm font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
            href="#prepare"
          >
            참가 준비 팁
          </Link>
        </div>
        <p className="mt-5 text-xs leading-6 text-slate-500 dark:text-slate-400">
          대회 일정과 참가 안내는 각 대회의 주최 측 공지를 함께 확인해 주세요.
        </p>
      </div>

      <div
        aria-hidden="true"
        className="relative mx-auto flex aspect-[1.12] w-full max-w-lg items-center justify-center overflow-hidden rounded-[2rem] bg-emerald-100 p-8 dark:bg-emerald-950"
      >
        <div className="absolute -right-14 -top-14 size-56 rounded-full border border-emerald-300/70 dark:border-emerald-700/70" />
        <div className="absolute -right-2 -top-2 size-32 rounded-full border border-emerald-300/70 dark:border-emerald-700/70" />
        <div className="absolute -bottom-24 -left-12 size-64 rounded-full border border-emerald-300/70 dark:border-emerald-700/70" />
        <div className="relative w-full max-w-sm -rotate-2 rounded-3xl bg-white p-7 shadow-xl shadow-emerald-950/10 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
            <span>Runner&apos;s note</span>
            <span>01 / 03</span>
          </div>
          <div className="my-7 flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
            <span className="text-5xl font-bold tracking-tight">RUN</span>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            한 걸음씩, 나만의 속도로
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight">
            오늘의 러닝이
            <br />
            내일의 출발선이 됩니다.
          </p>
        </div>
      </div>
    </section>
  );
}