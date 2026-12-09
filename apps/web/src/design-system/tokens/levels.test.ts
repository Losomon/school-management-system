import { describe, expect, it } from 'vitest';
import { levelBand, trend } from './levels';

describe('levelBand', () => {
  it('maps sub-levels to their band and rejects non-levels', () => {
    expect(levelBand('EE1')).toBe('EE');
    expect(levelBand('me2')).toBe('ME');
    expect(levelBand('BE2')).toBe('BE');
    expect(levelBand('ABS')).toBeNull();
  });
});

describe('trend', () => {
  it('compares points and ignores missing data', () => {
    expect(trend(5, 6)).toBe('up');
    expect(trend(6, 3)).toBe('down');
    expect(trend(4, 4)).toBe('flat');
    expect(trend(null, 4)).toBeNull();
  });
});
