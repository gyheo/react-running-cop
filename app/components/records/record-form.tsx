"use client";

import type { FormEvent } from "react";
import DatePicker from "./date-picker";
import type { RaceEntry } from "@/app/records/race-entry";

export type RecordFormValues = {
  date: string;
  raceName: string;
  distanceKm: string;
  hours: string;
  minutes: string;
  seconds: string;
  memo: string;
};

export default function RecordForm({
  form,
  editingId,
  selectedRace,
  distanceOptions,
  storageReady,
  storageError,
  formError,
  onFieldChange,
  onSubmit,
  onCancel,
  onRemoveRace,
}: {
  form: RecordFormValues;
  editingId: string | null;
  selectedRace: RaceEntry | undefined;
  distanceOptions: number[];
  storageReady: boolean;
  storageError: string | null;
  formError: string;
  onFieldChange: (field: keyof RecordFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  onRemoveRace: () => void;
}) {
  return (
    <section
      aria-labelledby="record-form-title"
      className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
    >
      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
        {editingId ? "UPDATE YOUR RUN" : "LOG YOUR RUN"}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight" id="record-form-title">
        {editingId ? "러닝 기록 수정" : "새 기록 추가"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        달린 날짜와 거리, 시간을 적어 나만의 기록을 남겨보세요.
      </p>

      {storageError ? (
        <p
          className="mt-5 rounded-xl bg-rose-50 p-4 text-sm leading-6 text-rose-800 dark:bg-rose-950 dark:text-rose-200"
          role="alert"
        >
          {storageError}
        </p>
      ) : !storageReady ? (
        <p className="mt-5 text-sm text-slate-500 dark:text-slate-400" role="status">
          기록을 불러오는 중입니다.
        </p>
      ) : null}

      <form className="mt-6 space-y-5" onSubmit={onSubmit}>
        <fieldset className="space-y-5" disabled={!storageReady}>
          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="record-date">
              달린 날짜
            </label>
            <DatePicker
              disabled={!storageReady}
              key={form.date}
              onChange={(date) => onFieldChange("date", date)}
              value={form.date}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="record-race-name">
              마라톤 대회 이름 <span className="font-normal text-slate-500">(선택)</span>
            </label>
            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
              id="record-race-name"
              maxLength={240}
              onChange={(event) => onFieldChange("raceName", event.target.value)}
              placeholder="예: 서울 마라톤"
              type="text"
              value={form.raceName}
            />
          </div>

          {selectedRace ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                    대회 정보
                  </p>
                  <p className="mt-1 font-semibold">{form.raceName || "대회 이름 미입력"}</p>
                </div>
                {!editingId ? (
                  <button
                    className="text-xs font-medium text-slate-600 underline underline-offset-2 dark:text-slate-300"
                    onClick={onRemoveRace}
                    type="button"
                  >
                    대회 정보 제거
                  </button>
                ) : null}
              </div>
              <dl className="mt-3 grid gap-2 text-sm text-slate-700 dark:text-slate-200">
                {[
                  ["일시", selectedRace.date],
                  ["장소", selectedRace.location],
                  ["종목", selectedRace.category],
                  ["주최", selectedRace.organizer],
                ]
                  .filter((detail) => detail[1])
                  .map(([label, value]) => (
                    <div className="flex gap-3" key={label}>
                      <dt className="w-10 shrink-0 text-slate-500 dark:text-slate-400">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          ) : null}

          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="record-distance">
              거리 (km)
            </label>
            <select
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
              id="record-distance"
              onChange={(event) => onFieldChange("distanceKm", event.target.value)}
              required
              value={form.distanceKm}
            >
              <option value="">거리를 선택해 주세요</option>
              {distanceOptions.map((distance) => (
                <option key={distance} value={distance}>
                  {distance.toLocaleString("ko-KR", { maximumFractionDigits: 4 })} km
                </option>
              ))}
            </select>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">걸린 시간</legend>
            <div className="grid grid-cols-3 gap-3">
              {([
                ["hours", "시간", "99"],
                ["minutes", "분", "59"],
                ["seconds", "초", "59"],
              ] as const).map(([field, label, max]) => (
                <div key={field}>
                  <label className="sr-only" htmlFor={`record-${field}`}>
                    {label}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      className="min-w-0 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
                      id={`record-${field}`}
                      max={max}
                      min="0"
                      onChange={(event) => onFieldChange(field, event.target.value)}
                      placeholder="0"
                      step="1"
                      type="number"
                      value={form[field]}
                    />
                    <span aria-hidden="true" className="text-sm text-slate-500 dark:text-slate-400">
                      {label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="record-memo">
              메모 <span className="font-normal text-slate-500">(선택)</span>
            </label>
            <textarea
              className="min-h-24 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
              id="record-memo"
              maxLength={240}
              onChange={(event) => onFieldChange("memo", event.target.value)}
              placeholder="코스나 컨디션을 기록해 보세요."
              value={form.memo}
            />
          </div>
        </fieldset>

        {formError ? (
          <p className="text-sm text-rose-700 dark:text-rose-300" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!storageReady}
            type="submit"
          >
            {editingId ? "수정 내용 저장" : "기록 저장"}
          </button>
          {editingId ? (
            <button
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-300 px-5 text-sm font-semibold transition hover:border-slate-500 dark:border-slate-700"
              onClick={onCancel}
              type="button"
            >
              수정 취소
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}