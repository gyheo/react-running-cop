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

export default function PreparationGuide() {
  return (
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
  );
}