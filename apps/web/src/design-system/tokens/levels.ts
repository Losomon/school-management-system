/**
 * CBC performance-level styling. Level meaning is carried by the CODE TEXT (EE1, ME2 …) first and
 * colour second, so it works for colour-blind users and in black-and-white printouts.
 * Contrast of each pair is ≥ 4.5:1 (re-check with a tool whenever tokens change).
 */
export type LevelBand = 'EE' | 'ME' | 'AE' | 'BE';

export const LEVEL_STYLES: Record<LevelBand, { chip: string; label: string; icon: string }> = {
  EE: {
    chip: 'bg-green-100 text-green-800 ring-green-300',
    label: 'Exceeds expectation',
    icon: '▲',
  },
  ME: { chip: 'bg-blue-100 text-blue-800 ring-blue-300', label: 'Meets expectation', icon: '●' },
  AE: {
    chip: 'bg-amber-100 text-amber-900 ring-amber-300',
    label: 'Approaches expectation',
    icon: '◐',
  },
  BE: { chip: 'bg-red-100 text-red-800 ring-red-300', label: 'Below expectation', icon: '▼' },
};

/** 'ME1' → 'ME'. Returns null for unknown codes (e.g. 'ABS' for absent). */
export function levelBand(code: string): LevelBand | null {
  const band = code.slice(0, 2).toUpperCase();
  return band in LEVEL_STYLES ? (band as LevelBand) : null;
}

/** Trend between two terms by points (higher is better). */
export function trend(prev: number | null, next: number | null): 'up' | 'down' | 'flat' | null {
  if (prev === null || next === null) return null;
  return next > prev ? 'up' : next < prev ? 'down' : 'flat';
}
