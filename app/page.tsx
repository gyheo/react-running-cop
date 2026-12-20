import Link from "next/link";

const preparationSteps = [
  {
    number: "01",
    title: "거리와 목표 정하기",
    description:
      "현재 달리기 경험에 맞는 종목을 고르고, 무리하지 않는 완주 목표를 세워보세요.",
  },
  {
    number: "02",
    title: "일정과 장소 확인하기",
    description:
      "참가할 대회의 날짜와 장소를 확인하고, 접수와 집결 안내는 주최 측 공지를 살펴보세요.",
  },
  {
    number: "03",
    title: "대회 당일 준비하기",
    description:
      "배번호와 러닝화, 날씨에 맞는 복장을 미리 챙기면 출발 전 여유를 더할 수 있어요.",
  },
];

export default function Home() {
  return (
    <main className="flex-1 bg-stone-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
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
              달리기를 좋아하는 당신의 다음 목표를 응원합니다. 참가하고 싶은 대회를
              살펴보고, 나만의 페이스로 준비를 시작해 보세요.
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

        <section
          aria-labelledby="prepare-title"
          className="border-t border-slate-200 py-16 sm:py-20 dark:border-slate-800"
          id="prepare"
        >
          <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                YOUR RACE, YOUR PACE
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl" id="prepare-title">
                첫 대회도 차근차근 준비해요
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-6 text-slate-600 dark:text-slate-300">
              설레는 출발을 위해, 참가 전에 확인하면 좋은 기본 항목을 모았습니다.
            </p>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {preparationSteps.map((step) => (
              <li
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                key={step.number}
              >
                <span className="text-sm font-bold tracking-widest text-emerald-700 dark:text-emerald-400">
                  {step.number}
                </span>
                <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 px-6 py-6 text-white sm:flex-row sm:items-center sm:px-8 dark:bg-slate-800">
            <div>
              <p className="text-lg font-semibold">나에게 맞는 대회부터 찾아볼까요?</p>
              <p className="mt-1 text-sm text-slate-300">
                대회 목록에서 일정과 장소 등 공개된 정보를 확인할 수 있습니다.
              </p>
            </div>
            <Link
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-100"
              href="/race"
              prefetch={false}
            >
              대회 목록 보기
            </Link>
          </div>
        </section>

        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          꾸준한 러닝을 응원합니다. 오늘도 안전하게 달려요.
        </footer>
      </div>
    </main>
  );
}
