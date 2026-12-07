"use client";

/**
 * Drafts handed from Scenarios to the Action centre. Written straight to localStorage so they
 * are there when /actions mounts after navigation.
 */
export type Draft = { id: string; kind: "reserve" | "flex" | "timing"; title: string; detail: string; gain: number; runwayAfter: number };

export const DRAFTS_KEY = "selfshield-drafts";
export const LETTER_KEY = "selfshield-letter";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the draft lives for this page only */
  }
}

export function readDrafts(): Draft[] {
  return read<{ items: Draft[] }>(DRAFTS_KEY, { items: [] }).items ?? [];
}
export function saveDrafts(items: Draft[]) {
  write(DRAFTS_KEY, { items });
}
export function addDraft(d: Draft) {
  saveDrafts([d, ...readDrafts().filter((x) => x.kind !== d.kind)]);
}

export function readLetter(): string | null {
  return read<{ body: string | null }>(LETTER_KEY, { body: null }).body;
}
export function saveLetter(body: string | null) {
  write(LETTER_KEY, { body });
}
