import { EXAMPLE_SCORE_BANDS, scoreToLevel } from '@hsms/shared';

/** Pure state logic for the assessment entry grid (kept separate from React so it is easy to test). */
export type Status = 'draft' | 'submitted' | 'returned' | 'approved' | 'locked';
export type Mode = 'level' | 'marks';

export interface Row {
  learnerId: string;
  level: string | null;
  score: number | null;
  absent: boolean;
}

export const emptyRows = (ids: string[]): Row[] =>
  ids.map((learnerId) => ({ learnerId, level: null, score: null, absent: false }));

/** Draft and returned grids can be edited; everything else is read-only. */
export const isEditable = (s: Status) => s === 'draft' || s === 'returned';

export const rowDone = (r: Row) => r.absent || r.level !== null;

export function completion(rows: Row[]) {
  const done = rows.filter(rowDone).length;
  return {
    done,
    total: rows.length,
    pct: rows.length ? Math.round((done / rows.length) * 100) : 0,
  };
}

export const canSubmit = (rows: Row[]) => rows.length > 0 && rows.every(rowDone);

export const setLevel = (rows: Row[], id: string, level: string): Row[] =>
  rows.map((r) => (r.learnerId === id ? { ...r, level, score: null, absent: false } : r));

export const setAbsent = (rows: Row[], id: string, absent: boolean): Row[] =>
  rows.map((r) =>
    r.learnerId === id
      ? { ...r, absent, level: absent ? null : r.level, score: absent ? null : r.score }
      : r,
  );

/** Marks mode: the level is DERIVED from the score with the shared conversion (never typed by hand). */
export function setScore(rows: Row[], id: string, raw: string, max: number): Row[] {
  return rows.map((r) => {
    if (r.learnerId !== id) return r;
    if (raw.trim() === '') return { ...r, score: null, level: null };
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n > max) return r; // reject out-of-range input; keep previous value
    return { ...r, score: n, level: scoreToLevel(n, max, EXAMPLE_SCORE_BANDS), absent: false };
  });
}

export type Action = 'submit' | 'approve' | 'return' | 'lock' | 'unlock';
const FLOW: Record<Status, Partial<Record<Action, Status>>> = {
  draft: { submit: 'submitted' },
  returned: { submit: 'submitted' },
  submitted: { approve: 'approved', return: 'returned' },
  approved: { lock: 'locked', return: 'returned' },
  locked: { unlock: 'draft' },
};
export const nextStatus = (s: Status, a: Action): Status | null => FLOW[s][a] ?? null;
