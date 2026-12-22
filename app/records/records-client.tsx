"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  getAveragePaceSeconds,
  isValidRecordDate,
  removeRecord,
  upsertRecord,
  type RunningRecord,
} from "./record-storage";
import { persistRecords, useRecordsStore } from "./records-store";
import DatePicker from "./date-picker";
import {
  createRecordRace,
  createRaceIdentity,
  getStoredRaceIdentity,
  getRecordDistanceOptions,
  getSuggestedRecordDate,
  readRaceEntry,
  type RaceEntry,
} from "./race-entry";

type RecordForm = {
  date: string;
  raceName: string;
  distanceKm: string;
  hours: string;
  minutes: string;
  seconds: string;
  memo: string;
};

const emptyForm: RecordForm = {
  date: "",
  raceName: "",
  distanceKm: "",
  hours: "",
  minutes: "",
  seconds: "",
  memo: "",
};

function getToday() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
}

function formatPaceSeconds(secondsPerKm: number) {
  return `${Math.floor(secondsPerKm / 60)}:${String(secondsPerKm % 60).padStart(2, "0")}`;
}

function formatPace(record: RunningRecord) {
  return formatPaceSeconds(Math.round(record.durationSeconds / record.distanceKm));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function makeRecordId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function RecordsFormClient({ initialRace }: { initialRace: RaceEntry | null }) {
  const { records, ready: storageReady, error: storageError } = useRecordsStore();
  const [form, setForm] = useState<RecordForm>(() => ({
    ...emptyForm,
    date: initialRace ? getSuggestedRecordDate(initialRace.date) : "",
    raceName: initialRace?.name ?? "",
  }));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [selectedRace, setSelectedRace] = useState<RaceEntry | undefined>(initialRace ?? undefined);
  const [selectedRaceIdentity, setSelectedRaceIdentity] = useState(() =>
    createRaceIdentity(initialRace ?? undefined),
  );
  const distanceOptions = getRecordDistanceOptions(
    selectedRace?.category ?? "",
    form.distanceKm ? Number(form.distanceKm) : undefined,
  );

  function resetForm() {
    setForm({ ...emptyForm, date: getToday() });
    setEditingId(null);
    setFormError("");
    setSelectedRace(undefined);
    setSelectedRaceIdentity(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const distanceKm = Number(form.distanceKm);
    const hours = Number(form.hours || 0);
    const minutes = Number(form.minutes || 0);
    const seconds = Number(form.seconds || 0);
    const durationSeconds = hours * 3600 + minutes * 60 + seconds;

    if (
      !isValidRecordDate(form.date) ||
      !Number.isFinite(distanceKm) ||
      distanceKm <= 0 ||
      distanceKm > 500 ||
      !distanceOptions.includes(distanceKm) ||
      !Number.isInteger(hours) ||
      hours < 0 ||
      hours > 99 ||
      !Number.isInteger(minutes) ||
      minutes < 0 ||
      minutes > 59 ||
      !Number.isInteger(seconds) ||
      seconds < 0 ||
      seconds > 59 ||
      durationSeconds <= 0
    ) {
      setFormError("날짜, 0보다 큰 거리, 올바른 기록 시간을 입력해 주세요.");
      return;
    }

    const race = createRecordRace(form.raceName, selectedRace);
    const raceOrigin = race ? getStoredRaceIdentity(selectedRace, selectedRaceIdentity) : undefined;
    const nextRecord: RunningRecord = {
      id: editingId ?? makeRecordId(),
      date: form.date,
      distanceKm,
      durationSeconds,
      memo: form.memo.trim().slice(0, 240),
      ...(race ? { race } : {}),
      ...(raceOrigin ? { raceOrigin } : {}),
    };

    if (persistRecords(upsertRecord(records, nextRecord))) {
      resetForm();
    }
  }

  function startEditing(record: RunningRecord) {
    const hours = Math.floor(record.durationSeconds / 3600);
    const minutes = Math.floor((record.durationSeconds % 3600) / 60);
    const seconds = record.durationSeconds % 60;

    setForm({
      date: record.date,
      raceName: record.race?.name ?? "",
      distanceKm: String(record.distanceKm),
      hours: String(hours),
      minutes: String(minutes),
      seconds: String(seconds),
      memo: record.memo,
    });
    setSelectedRace(record.race);
    setSelectedRaceIdentity(getStoredRaceIdentity(record.race, record.raceOrigin));
    setEditingId(record.id);
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id: string) {
    if (persistRecords(removeRecord(records, id)) && editingId === id) {
      resetForm();
    }
  }

  const totalDistance = records.reduce((sum, record) => sum + record.distanceKm, 0);
  const averagePaceSeconds = getAveragePaceSeconds(records);
  const averagePace = averagePaceSeconds === null ? "—" : formatPaceSeconds(averagePaceSeconds);

  return (
    <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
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
          <p className="mt-5 rounded-xl bg-rose-50 p-4 text-sm leading-6 text-rose-800 dark:bg-rose-950 dark:text-rose-200" role="alert">
            {storageError}
          </p>
        ) : !storageReady ? (
          <p className="mt-5 text-sm text-slate-500 dark:text-slate-400" role="status">
            기록을 불러오는 중입니다.
          </p>
        ) : null}

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <fieldset className="space-y-5" disabled={!storageReady}>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="record-date">
                달린 날짜
              </label>
              <DatePicker
                disabled={!storageReady}
                key={form.date}
                onChange={(date) => setForm({ ...form, date })}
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
                onChange={(event) => setForm({ ...form, raceName: event.target.value })}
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
                      onClick={() => {
                        setSelectedRace(undefined);
                        setSelectedRaceIdentity(undefined);
                        setForm({ ...form, raceName: "" });
                      }}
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
                  ].filter((detail) => detail[1]).map(([label, value]) => (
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
                onChange={(event) => setForm({ ...form, distanceKm: event.target.value })}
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
                        onChange={(event) => setForm({ ...form, [field]: event.target.value })}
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
                onChange={(event) => setForm({ ...form, memo: event.target.value })}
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
                onClick={resetForm}
                type="button"
              >
                수정 취소
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section aria-labelledby="records-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              YOUR RUNNING LOG
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight" id="records-title">
              저장된 러닝 기록
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-center dark:bg-emerald-950 sm:gap-5">
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">총 횟수</p>
              <p className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200 sm:text-2xl">
                {records.length}회
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">총 거리</p>
              <p className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200 sm:text-2xl">
                {totalDistance.toLocaleString("ko-KR", { maximumFractionDigits: 2 })} km
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">평균 페이스</p>
              <p className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200 sm:text-2xl">
                {averagePace}
                <span className="ml-1 text-xs font-medium">/km</span>
              </p>
            </div>
          </div>
        </div>

        {storageReady && records.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p aria-hidden="true" className="text-3xl">🏃</p>
            <h3 className="mt-4 font-semibold">첫 러닝 기록을 남겨보세요</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              저장한 기록은 이 브라우저에서 다시 확인할 수 있습니다.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {records.map((record) => (
              <li
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                key={record.id}
              >
                <article aria-label={`${formatDate(record.date)} 러닝 기록`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {formatDate(record.date)}
                      </p>
                      <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-2xl font-bold tracking-tight">
                        {record.distanceKm.toLocaleString("ko-KR", { maximumFractionDigits: 2 })} km
                        {record.race?.name ? (
                          <span className="text-base font-semibold text-emerald-800 dark:text-emerald-300">
                            {record.race.name}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        aria-label={`${formatDate(record.date)} 기록 수정`}
                        className="rounded-full border border-slate-300 px-3 py-2 text-sm font-medium transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:hover:text-emerald-400"
                        disabled={!storageReady}
                        onClick={() => startEditing(record)}
                        type="button"
                      >
                        수정
                      </button>
                      <button
                        aria-label={`${formatDate(record.date)} 기록 삭제`}
                        className="rounded-full border border-slate-300 px-3 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-500 dark:border-slate-700 dark:text-rose-300"
                        disabled={!storageReady}
                        onClick={() => handleDelete(record.id)}
                        type="button"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                  <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950 sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">걸린 시간</dt>
                      <dd className="mt-1 font-semibold tabular-nums">
                        {formatDuration(record.durationSeconds)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">평균 페이스</dt>
                      <dd className="mt-1 font-semibold tabular-nums">{formatPace(record)} /km</dd>
                    </div>
                  </dl>
                  {record.race ? (
                    <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 dark:border-emerald-950 dark:bg-emerald-950">
                      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        대회 기록
                      </p>
                      <p className="mt-1 font-semibold">{record.race.name}</p>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        {[
                          record.race.date,
                          record.race.location,
                          record.race.category,
                          record.race.organizer,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  ) : null}
                  {record.memo ? (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {record.memo}
                    </p>
                  ) : null}
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function RecordsClient({ initialRace }: { initialRace: RaceEntry | null }) {
  const searchParams = useSearchParams();
  const routeRace = readRaceEntry(Object.fromEntries(searchParams.entries()));
  const activeRace =
    JSON.stringify(routeRace) === JSON.stringify(initialRace) ? initialRace : routeRace;

  return <RecordsFormClient initialRace={activeRace} key={JSON.stringify(activeRace)} />;
}
