import type { Raga, SwaraId } from '../types/raga';

export interface SwaraMeta {
  id: SwaraId;
  semitone: number; // 0..11
  name: string;
  shortGroup: 'S' | 'R' | 'G' | 'M' | 'P' | 'D' | 'N';
  westernFromC: string;
  enharmonicWith?: SwaraId;
}

export const SWARA_LIST: SwaraMeta[] = [
  { id: 'S', semitone: 0, name: 'Shadjam', shortGroup: 'S', westernFromC: 'C' },
  { id: 'R1', semitone: 1, name: 'Shuddha Rishabham', shortGroup: 'R', westernFromC: 'C♯ / D♭' },
  { id: 'R2', semitone: 2, name: 'Chatushruti Rishabham', shortGroup: 'R', westernFromC: 'D', enharmonicWith: 'G1' },
  { id: 'G1', semitone: 2, name: 'Shuddha Gandharam', shortGroup: 'G', westernFromC: 'D', enharmonicWith: 'R2' },
  { id: 'R3', semitone: 3, name: 'Shatshruti Rishabham', shortGroup: 'R', westernFromC: 'D♯ / E♭', enharmonicWith: 'G2' },
  { id: 'G2', semitone: 3, name: 'Sadharana Gandharam', shortGroup: 'G', westernFromC: 'D♯ / E♭', enharmonicWith: 'R3' },
  { id: 'G3', semitone: 4, name: 'Antara Gandharam', shortGroup: 'G', westernFromC: 'E' },
  { id: 'M1', semitone: 5, name: 'Shuddha Madhyamam', shortGroup: 'M', westernFromC: 'F' },
  { id: 'M2', semitone: 6, name: 'Prati Madhyamam', shortGroup: 'M', westernFromC: 'F♯ / G♭' },
  { id: 'P', semitone: 7, name: 'Panchamam', shortGroup: 'P', westernFromC: 'G' },
  { id: 'D1', semitone: 8, name: 'Shuddha Dhaivatam', shortGroup: 'D', westernFromC: 'G♯ / A♭' },
  { id: 'D2', semitone: 9, name: 'Chatushruti Dhaivatam', shortGroup: 'D', westernFromC: 'A', enharmonicWith: 'N1' },
  { id: 'N1', semitone: 9, name: 'Shuddha Nishadam', shortGroup: 'N', westernFromC: 'A', enharmonicWith: 'D2' },
  { id: 'D3', semitone: 10, name: 'Shatshruti Dhaivatam', shortGroup: 'D', westernFromC: 'A♯ / B♭', enharmonicWith: 'N2' },
  { id: 'N2', semitone: 10, name: 'Kaishiki Nishadam', shortGroup: 'N', westernFromC: 'A♯ / B♭', enharmonicWith: 'D3' },
  { id: 'N3', semitone: 11, name: 'Kakali Nishadam', shortGroup: 'N', westernFromC: 'B' },
];

export const SWARA_BY_ID: Record<SwaraId, SwaraMeta> = Object.fromEntries(
  SWARA_LIST.map((s) => [s.id, s])
) as Record<SwaraId, SwaraMeta>;

export const SEMITONE_TO_SWARAS: Record<number, SwaraId[]> = {
  0: ['S'],
  1: ['R1'],
  2: ['R2', 'G1'],
  3: ['G2', 'R3'],
  4: ['G3'],
  5: ['M1'],
  6: ['M2'],
  7: ['P'],
  8: ['D1'],
  9: ['D2', 'N1'],
  10: ['N2', 'D3'],
  11: ['N3'],
};

export const WESTERN_NOTES = [
  'C',
  'C♯',
  'D',
  'D♯',
  'E',
  'F',
  'F♯',
  'G',
  'G♯',
  'A',
  'A♯',
  'B',
] as const;

export const SWARA_ORDER: SwaraId[] = SWARA_LIST.map((s) => s.id);

export function stripOctave(token: string): SwaraId {
  const cleaned = token.replace(/['.]/g, '') as SwaraId;
  return cleaned;
}

export function extractUniqueSwaras(arohanam: string[], avarohanam: string[]): SwaraId[] {
  const set = new Set<SwaraId>();
  for (const token of [...arohanam, ...avarohanam]) {
    const swara = stripOctave(token);
    if (SWARA_BY_ID[swara]) {
      set.add(swara);
    }
  }
  return Array.from(set).sort(
    (a, b) => SWARA_ORDER.indexOf(a) - SWARA_ORDER.indexOf(b)
  );
}

export function extractPitchClasses(swaras: SwaraId[]): number[] {
  const set = new Set<number>();
  for (const s of swaras) {
    set.add(SWARA_BY_ID[s].semitone);
  }
  return Array.from(set).sort((a, b) => a - b);
}

function countScaleLength(tokens: string[]): number {
  const unique = new Set<string>();
  for (const t of tokens) {
    const base = stripOctave(t);
    unique.add(base);
  }
  return unique.size;
}

function jatiLabel(count: number): string {
  if (count <= 4) return 'Swarantara';
  if (count === 5) return 'Audava';
  if (count === 6) return 'Shadava';
  return 'Sampoorna';
}

export function inferScalePattern(arohanam: string[], avarohanam: string[]): string {
  const asc = countScaleLength(arohanam);
  const desc = countScaleLength(avarohanam);
  return `${jatiLabel(asc)}–${jatiLabel(desc)}`;
}

export function detectVakra(arohanam: string[], avarohanam: string[]): boolean {
  const tokenPitch = (tok: string): number => {
    const base = stripOctave(tok);
    const semi = SWARA_BY_ID[base]?.semitone ?? 0;
    if (tok.endsWith("'")) return semi + 12;
    if (tok.endsWith('.')) return semi - 12;
    return semi;
  };
  for (let i = 1; i < arohanam.length; i++) {
    if (tokenPitch(arohanam[i]) <= tokenPitch(arohanam[i - 1])) {
      return true;
    }
  }
  for (let i = 1; i < avarohanam.length; i++) {
    if (tokenPitch(avarohanam[i]) >= tokenPitch(avarohanam[i - 1])) {
      return true;
    }
  }
  return false;
}

export interface RagaMatchResult {
  raga: Raga;
  matchType: 'exact' | 'superset' | 'subset';
  score: number;
  matchedCount: number;
  missingFromSelection: number;
  extraInSelection: number;
}

/**
 * Matches selected semitones (from piano) or selected swaras (from Carnatic swara picker)
 * against all ragas (both 72 Melakarthas and all Janyas).
 */
export function identifyRagas(
  allRagas: Raga[],
  selectedPitchClasses: number[],
  selectedSwaras: SwaraId[],
  mode: 'pitch' | 'swara'
): RagaMatchResult[] {
  if (mode === 'pitch' && selectedPitchClasses.length === 0) return [];
  if (mode === 'swara' && selectedSwaras.length === 0) return [];

  const results: RagaMatchResult[] = [];

  for (const raga of allRagas) {
    if (mode === 'pitch') {
      const ragaSet = new Set(raga.pitchClasses);
      const selSet = new Set(selectedPitchClasses);

      let intersection = 0;
      for (const p of selSet) {
        if (ragaSet.has(p)) intersection++;
      }

      const missingFromSelection = ragaSet.size - intersection;
      const extraInSelection = selSet.size - intersection;

      if (missingFromSelection === 0 && extraInSelection === 0) {
        results.push({
          raga,
          matchType: 'exact',
          score: 100 + (raga.kind === 'melakartha' ? 2 : 0),
          matchedCount: intersection,
          missingFromSelection: 0,
          extraInSelection: 0,
        });
      } else if (extraInSelection === 0 && intersection === selSet.size) {
        // Every note user picked is in this raga (raga is a superset of user's notes)
        results.push({
          raga,
          matchType: 'superset',
          score: 70 - missingFromSelection * 6 + (raga.kind === 'melakartha' ? 1 : 0),
          matchedCount: intersection,
          missingFromSelection,
          extraInSelection: 0,
        });
      } else if (missingFromSelection === 0 && intersection === ragaSet.size) {
        // Raga is a subset (janya scale contained inside user's selected notes)
        results.push({
          raga,
          matchType: 'subset',
          score: 55 - extraInSelection * 6,
          matchedCount: intersection,
          missingFromSelection: 0,
          extraInSelection,
        });
      }
    } else {
      const ragaSet = new Set(raga.swaras);
      const selSet = new Set(selectedSwaras);

      let intersection = 0;
      for (const sw of selSet) {
        if (ragaSet.has(sw)) intersection++;
      }

      const missingFromSelection = ragaSet.size - intersection;
      const extraInSelection = selSet.size - intersection;

      if (missingFromSelection === 0 && extraInSelection === 0) {
        results.push({
          raga,
          matchType: 'exact',
          score: 100 + (raga.kind === 'melakartha' ? 2 : 0),
          matchedCount: intersection,
          missingFromSelection: 0,
          extraInSelection: 0,
        });
      } else if (extraInSelection === 0 && intersection === selSet.size) {
        results.push({
          raga,
          matchType: 'superset',
          score: 70 - missingFromSelection * 6 + (raga.kind === 'melakartha' ? 1 : 0),
          matchedCount: intersection,
          missingFromSelection,
          extraInSelection: 0,
        });
      } else if (missingFromSelection === 0 && intersection === ragaSet.size) {
        results.push({
          raga,
          matchType: 'subset',
          score: 55 - extraInSelection * 6,
          matchedCount: intersection,
          missingFromSelection: 0,
          extraInSelection,
        });
      }
    }
  }

  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.raga.melakarthaNumber !== b.raga.melakarthaNumber) {
      return a.raga.melakarthaNumber - b.raga.melakarthaNumber;
    }
    return a.raga.name.localeCompare(b.raga.name);
  });
}

export function extractYouTubeVideoId(url: string): string | undefined {
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : undefined;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : undefined;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function extractSpotifyTrackId(url: string): string | undefined {
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  // Support spotify:track:<id> URI
  const uriMatch = trimmed.match(/^spotify:track:([a-zA-Z0-9]{22})$/);
  if (uriMatch) return uriMatch[1];
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'open.spotify.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      // e.g. /track/<id> or /intl-en/track/<id> or /embed/track/<id>
      const trackIdx = parts.indexOf('track');
      if (trackIdx !== -1 && parts[trackIdx + 1]) {
        const id = parts[trackIdx + 1];
        return /^[a-zA-Z0-9]{22}$/.test(id) ? id : undefined;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}
