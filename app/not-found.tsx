import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-8">
      <section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-12">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
          404 · Not Found
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          페이지를 찾을 수 없습니다.
        </h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          요청하신 페이지가 없거나 주소가 변경되었을 수 있습니다.
        </p>
        <nav aria-label="페이지 이동" className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            href="/"
            prefetch={false}
          >
            메인 페이지
          </Link>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-300 px-5 text-sm font-semibold transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:hover:text-emerald-400"
            href="/race"
            prefetch={false}
          >
            대회 목록
          </Link>
        </nav>
      </section>
    </main>
  );
}
