"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  getAveragePaceSeconds,
  isValidRecordDate,
  removeRecord,
  upsertRecord,
  type RunningRecord,
} from "@/app/records/record-storage";
import { persistRecords, useRecordsStore } from "@/app/records/records-store";
import RecordForm, { type RecordFormValues } from "./record-form";
import {
  createRecordRace,
  createRaceIdentity,
  getStoredRaceIdentity,
  getRecordDistanceOptions,
  getSuggestedRecordDate,
  readRaceEntry,
  type RaceEntry,
} from "@/app/records/race-entry";
import RecordList from "./record-list";
import RecordSummary from "./record-summary";

const emptyForm: RecordFormValues = {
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
  const [form, setForm] = useState<RecordFormValues>(() => ({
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
      <RecordForm
        distanceOptions={distanceOptions}
        editingId={editingId}
        form={form}
        formError={formError}
        onCancel={resetForm}
        onFieldChange={(field, value) =>
          setForm((current) => ({ ...current, [field]: value }))
        }
        onRemoveRace={() => {
          setSelectedRace(undefined);
          setSelectedRaceIdentity(undefined);
          setForm((current) => ({ ...current, raceName: "" }));
        }}
        onSubmit={handleSubmit}
        selectedRace={selectedRace}
        storageError={storageError}
        storageReady={storageReady}
      />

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
          <RecordSummary
            averagePace={averagePace}
            count={records.length}
            totalDistance={totalDistance}
          />
        </div>

        <RecordList
          formatDate={formatDate}
          formatDuration={formatDuration}
          formatPace={formatPace}
          onDelete={handleDelete}
          onEdit={startEditing}
          records={records}
          storageReady={storageReady}
        />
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
