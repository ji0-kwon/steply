"use client";

// 내 조건(나이·지역·상황)을 이 기기의 localStorage 에 남기고 읽는 도구. (PRD R7: 서버로 보내지 않는다)
import { useMemo, useSyncExternalStore } from "react";
import { type Conditions, normalizeConditions, STORAGE_KEY } from "./conditions";

const CHANGED = "steply:conditions-changed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // 저장소를 못 쓰는 환경(시크릿 창 등)에서도 화면은 돌아가야 한다
  }
}

function getServerSnapshot(): string | null {
  return null;
}

/** 저장된 조건. 저장된 게 없거나 서버에서 그리는 중이면 null */
export function useStoredConditions(): Conditions | null {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    if (!raw) return null;
    try {
      return normalizeConditions(JSON.parse(raw));
    } catch {
      return null;
    }
  }, [raw]);
}

export function saveConditions(c: Conditions): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // 저장하지 못해도 찾기는 계속 된다
  }
}
