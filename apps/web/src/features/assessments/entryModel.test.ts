import { describe, expect, it } from 'vitest';
import {
  canSubmit,
  completion,
  emptyRows,
  isEditable,
  nextStatus,
  setAbsent,
  setLevel,
  setScore,
} from './entryModel';

describe('entry model', () => {
  const base = emptyRows(['a', 'b', 'c']);

  it('tracks completion and blocks submit until every learner has a level or is absent', () => {
    expect(completion(base)).toEqual({ done: 0, total: 3, pct: 0 });
    let rows = setLevel(base, 'a', 'ME1');
    rows = setAbsent(rows, 'b', true);
    expect(completion(rows).pct).toBe(67);
    expect(canSubmit(rows)).toBe(false);
    rows = setLevel(rows, 'c', 'EE2');
    expect(canSubmit(rows)).toBe(true);
    expect(canSubmit([])).toBe(false);
  });

  it('choosing a level clears absence and marking absent clears the level', () => {
    let rows = setAbsent(setLevel(base, 'a', 'ME1'), 'a', true);
    expect(rows[0]).toMatchObject({ absent: true, level: null });
    rows = setLevel(rows, 'a', 'AE1');
    expect(rows[0]).toMatchObject({ absent: false, level: 'AE1' });
  });

  it('derives the level from a score with the shared conversion and rejects bad input', () => {
    let rows = setScore(base, 'a', '45', 50); // 90% → EE1 in the example bands
    expect(rows[0]).toMatchObject({ score: 45, level: 'EE1' });
    rows = setScore(rows, 'a', '51', 50); // above max: ignored
    expect(rows[0]!.score).toBe(45);
    rows = setScore(rows, 'a', '-3', 50);
    expect(rows[0]!.score).toBe(45);
    rows = setScore(rows, 'a', '', 50);
    expect(rows[0]).toMatchObject({ score: null, level: null });
  });

  it('only draft and returned grids are editable', () => {
    expect(['draft', 'returned'].every((s) => isEditable(s as never))).toBe(true);
    expect(['submitted', 'approved', 'locked'].some((s) => isEditable(s as never))).toBe(false);
  });

  it('follows the review workflow and forbids shortcuts', () => {
    expect(nextStatus('draft', 'submit')).toBe('submitted');
    expect(nextStatus('submitted', 'approve')).toBe('approved');
    expect(nextStatus('submitted', 'return')).toBe('returned');
    expect(nextStatus('returned', 'submit')).toBe('submitted');
    expect(nextStatus('approved', 'lock')).toBe('locked');
    expect(nextStatus('locked', 'unlock')).toBe('draft');
    expect(nextStatus('draft', 'approve')).toBeNull(); // cannot approve a draft
    expect(nextStatus('draft', 'lock')).toBeNull();
    expect(nextStatus('locked', 'submit')).toBeNull();
  });
});
