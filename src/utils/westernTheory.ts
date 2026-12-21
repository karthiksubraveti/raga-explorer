export interface StaffNote {
  midi: number;
  letter: 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';
  accidental: '' | '#' | 'b';
  octave: number;
  label: string; // e.g. "C4", "F#4", "Bb3"
  diatonicStep: number; // relative to C0 (C4 = 28)
}

const LETTER_BASE_SEMITONE: Record<StaffNote['letter'], number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const LETTERS: StaffNote['letter'][] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

export function makeStaffNote(
  letter: StaffNote['letter'],
  octave: number,
  accidental: '' | '#' | 'b' = ''
): StaffNote {
  const base = LETTER_BASE_SEMITONE[letter];
  const offset = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0;
  const midi = (octave + 1) * 12 + base + offset;
  const diatonicStep = octave * 7 + LETTERS.indexOf(letter);
  const accSymbol = accidental === '#' ? '♯' : accidental === 'b' ? '♭' : '';
  return {
    midi,
    letter,
    accidental,
    octave,
    label: `${letter}${accSymbol}${octave}`,
    diatonicStep,
  };
}

// Natural notes in comfortable sight-reading ranges
export const TREBLE_NATURAL_NOTES: StaffNote[] = [
  makeStaffNote('C', 4),
  makeStaffNote('D', 4),
  makeStaffNote('E', 4),
  makeStaffNote('F', 4),
  makeStaffNote('G', 4),
  makeStaffNote('A', 4),
  makeStaffNote('B', 4),
  makeStaffNote('C', 5),
  makeStaffNote('D', 5),
  makeStaffNote('E', 5),
  makeStaffNote('F', 5),
  makeStaffNote('G', 5),
  makeStaffNote('A', 5),
];

export const BASS_NATURAL_NOTES: StaffNote[] = [
  makeStaffNote('E', 2),
  makeStaffNote('F', 2),
  makeStaffNote('G', 2),
  makeStaffNote('A', 2),
  makeStaffNote('B', 2),
  makeStaffNote('C', 3),
  makeStaffNote('D', 3),
  makeStaffNote('E', 3),
  makeStaffNote('F', 3),
  makeStaffNote('G', 3),
  makeStaffNote('A', 3),
  makeStaffNote('B', 3),
  makeStaffNote('C', 4),
];

export const TREBLE_ACCIDENTAL_NOTES: StaffNote[] = [
  ...TREBLE_NATURAL_NOTES,
  makeStaffNote('F', 4, '#'),
  makeStaffNote('C', 5, '#'),
  makeStaffNote('G', 4, '#'),
  makeStaffNote('B', 4, 'b'),
  makeStaffNote('E', 5, 'b'),
  makeStaffNote('A', 4, 'b'),
];

export const BASS_ACCIDENTAL_NOTES: StaffNote[] = [
  ...BASS_NATURAL_NOTES,
  makeStaffNote('F', 3, '#'),
  makeStaffNote('C', 3, '#'),
  makeStaffNote('B', 2, 'b'),
  makeStaffNote('E', 3, 'b'),
  makeStaffNote('A', 3, 'b'),
];

export const WESTERN_NOTE_NAMES = [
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

export interface WesternScaleDef {
  id: string;
  name: string;
  intervals: number[]; // semitones from root (0..11)
  carnaticEquivalent?: string;
  category: 'Scale / Mode' | 'Pentatonic / Blues';
}

export const WESTERN_SCALES: WesternScaleDef[] = [
  { id: 'major', name: 'Major (Ionian)', intervals: [0, 2, 4, 5, 7, 9, 11], carnaticEquivalent: 'Sankarabharanam (#29)', category: 'Scale / Mode' },
  { id: 'natural-minor', name: 'Natural Minor (Aeolian)', intervals: [0, 2, 3, 5, 7, 8, 10], carnaticEquivalent: 'Natabhairavi (#20)', category: 'Scale / Mode' },
  { id: 'harmonic-minor', name: 'Harmonic Minor', intervals: [0, 2, 3, 5, 7, 8, 11], carnaticEquivalent: 'Keeravani (#21)', category: 'Scale / Mode' },
  { id: 'melodic-minor', name: 'Melodic Minor (Asc.)', intervals: [0, 2, 3, 5, 7, 9, 11], carnaticEquivalent: 'Gourimanohari (#23)', category: 'Scale / Mode' },
  { id: 'dorian', name: 'Dorian Mode', intervals: [0, 2, 3, 5, 7, 9, 10], carnaticEquivalent: 'Kharaharapriya (#22)', category: 'Scale / Mode' },
  { id: 'phrygian', name: 'Phrygian Mode', intervals: [0, 1, 3, 5, 7, 8, 10], carnaticEquivalent: 'Hanumatodi (#8)', category: 'Scale / Mode' },
  { id: 'lydian', name: 'Lydian Mode', intervals: [0, 2, 4, 6, 7, 9, 11], carnaticEquivalent: 'Mechakalyani (#65)', category: 'Scale / Mode' },
  { id: 'mixolydian', name: 'Mixolydian Mode', intervals: [0, 2, 4, 5, 7, 9, 10], carnaticEquivalent: 'Harikambhoji (#28)', category: 'Scale / Mode' },
  { id: 'locrian', name: 'Locrian Mode', intervals: [0, 1, 3, 5, 6, 8, 10], category: 'Scale / Mode' },
  { id: 'phrygian-dominant', name: 'Phrygian Dominant', intervals: [0, 1, 4, 5, 7, 8, 10], carnaticEquivalent: 'Vakulabharanam (#14)', category: 'Scale / Mode' },
  { id: 'major-pentatonic', name: 'Major Pentatonic', intervals: [0, 2, 4, 7, 9], carnaticEquivalent: 'Mohanam', category: 'Pentatonic / Blues' },
  { id: 'minor-pentatonic', name: 'Minor Pentatonic', intervals: [0, 3, 5, 7, 10], carnaticEquivalent: 'Shuddha Dhanyasi', category: 'Pentatonic / Blues' },
  { id: 'blues', name: 'Blues Scale', intervals: [0, 3, 5, 6, 7, 10], category: 'Pentatonic / Blues' },
];

export interface WesternChordDef {
  id: string;
  name: string;
  symbol: string;
  intervals: number[];
}

export const WESTERN_CHORDS: WesternChordDef[] = [
  { id: 'maj', name: 'Major Triad', symbol: '', intervals: [0, 4, 7] },
  { id: 'min', name: 'Minor Triad', symbol: 'm', intervals: [0, 3, 7] },
  { id: 'dim', name: 'Diminished Triad', symbol: 'dim', intervals: [0, 3, 6] },
  { id: 'aug', name: 'Augmented Triad', symbol: 'aug', intervals: [0, 4, 8] },
  { id: 'sus2', name: 'Suspended 2nd', symbol: 'sus2', intervals: [0, 2, 7] },
  { id: 'sus4', name: 'Suspended 4th', symbol: 'sus4', intervals: [0, 5, 7] },
  { id: 'maj7', name: 'Major 7th', symbol: 'maj7', intervals: [0, 4, 7, 11] },
  { id: 'min7', name: 'Minor 7th', symbol: 'm7', intervals: [0, 3, 7, 10] },
  { id: 'dom7', name: 'Dominant 7th', symbol: '7', intervals: [0, 4, 7, 10] },
  { id: 'dim7', name: 'Diminished 7th', symbol: 'dim7', intervals: [0, 3, 6, 9] },
];

export interface WesternMatch {
  kind: 'chord' | 'scale';
  rootName: string;
  title: string;
  notes: string[];
  carnaticEquivalent?: string;
}

export function identifyWesternScalesAndChords(pitchClasses: number[]): WesternMatch[] {
  if (pitchClasses.length < 2) return [];
  const selectedSet = new Set(pitchClasses.map((p) => ((p % 12) + 12) % 12));
  const matches: WesternMatch[] = [];

  for (const root of pitchClasses) {
    const rootNorm = ((root % 12) + 12) % 12;
    const rootName = WESTERN_NOTE_NAMES[rootNorm];
    const relative = new Set(
      Array.from(selectedSet).map((p) => (p - rootNorm + 12) % 12)
    );

    // Exact chord match
    for (const chord of WESTERN_CHORDS) {
      if (
        chord.intervals.length === relative.size &&
        chord.intervals.every((i) => relative.has(i))
      ) {
        matches.push({
          kind: 'chord',
          rootName,
          title: `${rootName}${chord.symbol} — ${chord.name}`,
          notes: chord.intervals.map((i) => WESTERN_NOTE_NAMES[(rootNorm + i) % 12]),
        });
      }
    }

    // Exact scale/mode match
    for (const scale of WESTERN_SCALES) {
      if (
        scale.intervals.length === relative.size &&
        scale.intervals.every((i) => relative.has(i))
      ) {
        matches.push({
          kind: 'scale',
          rootName,
          title: `${rootName} ${scale.name}`,
          notes: scale.intervals.map((i) => WESTERN_NOTE_NAMES[(rootNorm + i) % 12]),
          carnaticEquivalent: scale.carnaticEquivalent,
        });
      }
    }
  }

  // Prioritize C-rooted or chords first cleanly
  return matches.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'chord' ? -1 : 1;
    if (a.rootName === 'C' && b.rootName !== 'C') return -1;
    if (b.rootName === 'C' && a.rootName !== 'C') return 1;
    return a.title.localeCompare(b.title);
  });
}

export interface WesternIntervalDef {
  semitones: number;
  name: string;
  short: string;
}

export const WESTERN_INTERVALS: WesternIntervalDef[] = [
  { semitones: 1, name: 'Minor 2nd', short: 'm2' },
  { semitones: 2, name: 'Major 2nd', short: 'M2' },
  { semitones: 3, name: 'Minor 3rd', short: 'm3' },
  { semitones: 4, name: 'Major 3rd', short: 'M3' },
  { semitones: 5, name: 'Perfect 4th', short: 'P4' },
  { semitones: 6, name: 'Tritone', short: 'TT' },
  { semitones: 7, name: 'Perfect 5th', short: 'P5' },
  { semitones: 8, name: 'Minor 6th', short: 'm6' },
  { semitones: 9, name: 'Major 6th', short: 'M6' },
  { semitones: 10, name: 'Minor 7th', short: 'm7' },
  { semitones: 11, name: 'Major 7th', short: 'M7' },
  { semitones: 12, name: 'Octave', short: 'P8' },
];
