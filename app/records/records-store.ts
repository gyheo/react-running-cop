"use client";

import { useSyncExternalStore } from "react";
import {
  parseRecords,
  readRecords,
  RECORDS_STORAGE_KEY,
  sortRecords,
  writeRecords,
  type RunningRecord,
} from "./record-storage";

type RecordsSnapshot = {
  records: RunningRecord[];
  ready: boolean;
  error: string;
};

const serverSnapshot: RecordsSnapshot = { records: [], ready: false, error: "" };
let recordsSnapshot = serverSnapshot;
let storageListenerAttached = false;
const storageSubscribers = new Set<() => void>();

function notifyStorageSubscribers() {
  storageSubscribers.forEach((subscriber) => subscriber());
}

function handleStorageChange(event: StorageEvent) {
  if (event.key !== RECORDS_STORAGE_KEY && event.key !== null) {
    return;
  }

  try {
    const records =
      event.key === RECORDS_STORAGE_KEY
        ? parseRecords(event.newValue)
        : readRecords(window.localStorage);
    recordsSnapshot = { records, ready: true, error: "" };
  } catch {
    recordsSnapshot = {
      ...recordsSnapshot,
      ready: false,
      error: "다른 탭에서 변경한 기록을 읽지 못했습니다. 저장 데이터를 확인해 주세요.",
    };
  }

  notifyStorageSubscribers();
}

function subscribeToStorage(subscriber: () => void) {
  const isFirstSubscriber = storageSubscribers.size === 0;
  storageSubscribers.add(subscriber);

  if (isFirstSubscriber) {
    try {
      recordsSnapshot = {
        records: readRecords(window.localStorage),
        ready: true,
        error: "",
      };
    } catch {
      recordsSnapshot = {
        records: [],
        ready: false,
        error:
          "브라우저에서 기록을 읽지 못했습니다. 저장 공간 설정이나 저장된 데이터 형식을 확인해 주세요.",
      };
    }
  }

  if (!storageListenerAttached) {
    window.addEventListener("storage", handleStorageChange);
    storageListenerAttached = true;
  }

  return () => {
    storageSubscribers.delete(subscriber);
    if (storageSubscribers.size === 0 && storageListenerAttached) {
      window.removeEventListener("storage", handleStorageChange);
      storageListenerAttached = false;
    }
  };
}

function getStorageSnapshot() {
  return recordsSnapshot;
}

function getServerSnapshot() {
  return serverSnapshot;
}

export function useRecordsStore() {
  return useSyncExternalStore(subscribeToStorage, getStorageSnapshot, getServerSnapshot);
}

export function persistRecords(nextRecords: RunningRecord[]) {
  try {
    writeRecords(window.localStorage, nextRecords);
    recordsSnapshot = { records: sortRecords(nextRecords), ready: true, error: "" };
    notifyStorageSubscribers();
    return true;
  } catch {
    recordsSnapshot = {
      ...recordsSnapshot,
      ready: false,
      error: "기록을 브라우저에 저장하지 못했습니다. 저장 공간을 확인해 주세요.",
    };
    notifyStorageSubscribers();
    return false;
  }
}