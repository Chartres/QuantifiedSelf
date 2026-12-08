import { describe, expect, it, vi } from 'vitest';
import { loadState, saveState } from './storage';

function keptCopies(): string[] {
  const out: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith('telo:v1:corrupt:')) out.push(localStorage.getItem(k)!);
  }
  return out;
}

describe('loadState', () => {
  it('returns an empty state when nothing is stored', () => {
    expect(loadState()).toEqual({ entries: [] });
  });

  it('keeps corrupt JSON aside under a timestamped key and reports it', () => {
    localStorage.setItem('telo:v1', '{not valid json');
    expect(loadState()).toEqual({ entries: [], problem: 'kept' });
    expect(keptCopies()).toEqual(['{not valid json']);
  });

  it('keeps a wrong-shape value aside and reports it', () => {
    localStorage.setItem('telo:v1', JSON.stringify({ foo: 'bar' }));
    expect(loadState()).toEqual({ entries: [], problem: 'kept' });
    expect(keptCopies()).toEqual([JSON.stringify({ foo: 'bar' })]);
  });

  it('keeps a value whose entries is not an array aside', () => {
    localStorage.setItem('telo:v1', JSON.stringify({ entries: 'nope' }));
    expect(loadState()).toEqual({ entries: [], problem: 'kept' });
    expect(keptCopies()).toHaveLength(1);
  });

  it('salvages well-formed entries and keeps the full original aside', () => {
    const raw = JSON.stringify({ entries: [{ date: '2026-07-01', wallGapCm: 5 }, { oops: true }, 42] });
    localStorage.setItem('telo:v1', raw);
    expect(loadState()).toEqual({ entries: [{ date: '2026-07-01', wallGapCm: 5 }], problem: 'kept' });
    expect(keptCopies()).toEqual([raw]);
  });

  it('reports unreadable storage instead of pretending it is empty', () => {
    const spy = vi.spyOn(globalThis.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect(loadState()).toEqual({ entries: [], problem: 'unreadable' });
    spy.mockRestore();
  });

  it('reports unreadable when the corrupt value cannot be kept aside', () => {
    localStorage.setItem('telo:v1', '{broken');
    const spy = vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(loadState()).toEqual({ entries: [], problem: 'unreadable' });
    spy.mockRestore();
  });

  it('round-trips a state saved by saveState', () => {
    const state = { entries: [{ date: '2026-07-01', wallAngels: 6 }] };
    expect(saveState(state)).toBe(true);
    expect(loadState()).toEqual(state);
  });
});

describe('saveState', () => {
  it('returns false on a setItem failure instead of throwing', () => {
    const spy = vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(saveState({ entries: [] })).toBe(false);
    spy.mockRestore();
  });

  it('keeps a corrupt stored value aside before overwriting it, once', () => {
    localStorage.setItem('telo:v1', '{not valid json');
    loadState();
    expect(saveState({ entries: [{ date: '2026-07-02' }] })).toBe(true);
    expect(keptCopies()).toEqual(['{not valid json']);
    expect(loadState()).toEqual({ entries: [{ date: '2026-07-02' }] });
  });

  it('does not overwrite a corrupt value it could not keep aside', () => {
    localStorage.setItem('telo:v1', '{not valid json');
    const realSet = localStorage.setItem.bind(localStorage);
    const spy = vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation((k, v) => {
      if (k.startsWith('telo:v1:corrupt:')) throw new Error('QuotaExceededError');
      realSet(k, v);
    });
    expect(saveState({ entries: [{ date: '2026-07-02' }] })).toBe(false);
    expect(localStorage.getItem('telo:v1')).toBe('{not valid json');
    spy.mockRestore();
  });
});
