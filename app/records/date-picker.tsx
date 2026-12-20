"use client";

import { useState } from "react";

type DatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

function parseDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  const [, year, month, day] = match.map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

function toDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DatePicker({ value, onChange, disabled = false }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const selectedDate = parseDate(value) ?? new Date();
    return new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  });
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const days = Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  const monthLabel = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
  }).format(visibleMonth);

  function changeMonth(amount: number) {
    setVisibleMonth(new Date(year, month + amount, 1));
  }

  function chooseDay(day: number) {
    onChange(toDateValue(new Date(year, month, day)));
    setIsOpen(false);
  }

  function handleInputChange(nextValue: string) {
    onChange(nextValue);
    const selectedDate = parseDate(nextValue);
    if (selectedDate) {
      setVisibleMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    }
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
          id="record-date"
          onChange={(event) => handleInputChange(event.target.value)}
          required
          type="date"
          value={value}
          disabled={disabled}
        />
        <button
          aria-controls="record-date-calendar"
          aria-expanded={isOpen}
          aria-label={isOpen ? "달력 닫기" : "달력 열기"}
          className="shrink-0 rounded-xl border border-slate-300 px-4 text-sm font-semibold transition hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-60 dark:border-slate-700 dark:hover:text-emerald-400"
          disabled={disabled}
          onClick={() => setIsOpen((open) => !open)}
          type="button"
        >
          달력
        </button>
      </div>
      {isOpen ? (
        <div
          aria-label="달력"
          className="absolute left-0 z-10 mt-2 w-full min-w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900"
          id="record-date-calendar"
          role="dialog"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              aria-label="이전 달"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              onClick={() => changeMonth(-1)}
              type="button"
            >
              ‹
            </button>
            <h3 aria-live="polite" className="font-semibold">
              {monthLabel}
            </h3>
            <button
              aria-label="다음 달"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              onClick={() => changeMonth(1)}
              type="button"
            >
              ›
            </button>
          </div>
          <div aria-label={`${monthLabel} 날짜 선택`} className="grid grid-cols-7 gap-1" role="group">
            {["일", "월", "화", "수", "목", "금", "토"].map((weekday) => (
              <span
                className="py-2 text-center text-xs font-medium text-slate-500 dark:text-slate-400"
                key={weekday}
              >
                {weekday}
              </span>
            ))}
            {days.map((day, index) => {
              const date = day ? toDateValue(new Date(year, month, day)) : "";
              const isSelected = date === value;

              return day ? (
                <button
                  aria-label={`${year}년 ${month + 1}월 ${day}일`}
                  aria-pressed={isSelected}
                  className={`h-9 rounded-lg text-sm transition ${
                    isSelected
                      ? "bg-emerald-600 font-semibold text-white"
                      : "hover:bg-emerald-50 dark:hover:bg-slate-800"
                  }`}
                  key={date}
                  onClick={() => chooseDay(day)}
                  type="button"
                >
                  {day}
                </button>
              ) : (
                <span aria-hidden="true" key={`empty-${index}`} />
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}