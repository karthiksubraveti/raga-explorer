import type { Raga } from '../types/raga';
import { JANYA_RAGAS } from './janyas';
import { CHAKRAS, MELAKARTHA_RAGAS } from './melakarthas';

export { CHAKRAS, JANYA_RAGAS, MELAKARTHA_RAGAS };

export const ALL_RAGAS: Raga[] = [...MELAKARTHA_RAGAS, ...JANYA_RAGAS];

export const RAGA_BY_ID: Record<string, Raga> = Object.fromEntries(
  ALL_RAGAS.map((r) => [r.id, r])
);

export const MELAKARTHA_BY_NUMBER: Record<number, Raga> = Object.fromEntries(
  MELAKARTHA_RAGAS.map((r) => [r.melakarthaNumber, r])
);

export const JANYAS_BY_MELAKARTHA: Record<number, Raga[]> = (() => {
  const map: Record<number, Raga[]> = {};
  for (let i = 1; i <= 72; i++) {
    map[i] = [];
  }
  for (const janya of JANYA_RAGAS) {
    map[janya.melakarthaNumber].push(janya);
  }
  return map;
})();
