import type { Entry } from './entries';

const STORAGE_KEY = 'telo:v1';
/** A stored value that did not parse cleanly is copied here (plus an ISO timestamp) before anything overwrites it. */
const KEPT_PREFIX = 'telo:v1:corrupt:';

export type TeloState = {
  entries: Entry[];
};

/**
 * 'kept': the stored value was damaged; the original is copied under telo:v1:corrupt:<time>.
 * 'unreadable': storage could not be read, or the damaged value could not be copied aside.
 */
export type LoadResult = TeloState & { problem?: 'kept' | 'unreadable' };

function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.date === 'string';
}

/** Tolerant parse: salvages what it can; `intact` is false if anything had to be dropped. */
function parse(raw: string): { state: TeloState; intact: boolean } {
  let obj: unknown;
  try {
    obj = JSON.parse(raw);
  } catch {
    return { state: { entries: [] }, intact: false };
  }
  const list = (obj as { entries?: unknown } | null)?.entries;
  if (!Array.isArray(list)) return { state: { entries: [] }, intact: false };
  const entries = list.filter(isEntry);
  return { state: { entries }, intact: entries.length === list.length };
}

/** Copies a damaged value aside, unless an identical copy already exists. Throws if it cannot. */
function keepAside(raw: string): void {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(KEPT_PREFIX) && localStorage.getItem(key) === raw) return;
  }
  localStorage.setItem(KEPT_PREFIX + new Date().toISOString(), raw);
}

export function loadState(): LoadResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { entries: [], problem: 'unreadable' };
  }
  if (raw === null) return { entries: [] };
  const { state, intact } = parse(raw);
  if (intact) return state;
  try {
    keepAside(raw);
    return { ...state, problem: 'kept' };
  } catch {
    return { ...state, problem: 'unreadable' };
  }
}

/** Returns false when nothing was written. A damaged stored value is never overwritten before it is kept aside. */
export function saveState(state: TeloState): boolean {
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current !== null && !parse(current).intact) keepAside(current);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
