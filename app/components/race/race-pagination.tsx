import Link from "next/link";
import { Fragment } from "react";

export default function RacePagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  const navigationPage = Math.min(currentPage, totalPages);
  const previousPage = navigationPage > 1 ? navigationPage - 1 : null;
  const nextPage = navigationPage < totalPages ? navigationPage + 1 : null;
  const firstVisiblePage = Math.max(1, navigationPage - 2);
  const lastVisiblePage = Math.min(totalPages, navigationPage + 2);
  const visiblePages = new Set([1, totalPages]);

  for (let page = firstVisiblePage; page <= lastVisiblePage; page += 1) {
    visiblePages.add(page);
  }

  const pages = [...visiblePages].sort((first, second) => first - second);
  const linkClassName =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";
  const activeClassName = "border-emerald-600 bg-emerald-600 text-white";
  const inactiveClassName =
    "border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";
  const disabledClassName =
    "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600";

  function pageLink(page: number | null, label: string, ariaLabel: string) {
    if (page === null) {
      return (
        <span
          aria-disabled="true"
          aria-label={ariaLabel}
          className={`${linkClassName} ${disabledClassName}`}
        >
          {label}
        </span>
      );
    }

    return (
      <Link
        aria-label={ariaLabel}
        className={`${linkClassName} ${inactiveClassName}`}
        href={`/race?page=${page}`}
        prefetch={false}
      >
        {label}
      </Link>
    );
  }

  return (
    <nav aria-label="대회 목록 페이지">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {pageLink(previousPage, "이전", "이전 페이지")}
        {pages.map((page, index) => (
          <Fragment key={page}>
            {index > 0 && pages[index - 1] < page - 1 && (
              <span aria-hidden="true" className="px-1 text-slate-500">
                …
              </span>
            )}
            {page === currentPage ? (
              <span
                aria-current="page"
                aria-label={`${page}페이지`}
                className={`${linkClassName} ${activeClassName}`}
              >
                {page}
              </span>
            ) : (
              <Link
                aria-label={`${page}페이지`}
                className={`${linkClassName} ${inactiveClassName}`}
                href={`/race?page=${page}`}
                prefetch={false}
              >
                {page}
              </Link>
            )}
          </Fragment>
        ))}
        {pageLink(nextPage, "다음", "다음 페이지")}
      </div>
    </nav>
  );
}