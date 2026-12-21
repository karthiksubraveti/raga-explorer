import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Ear,
  Flame,
  Music,
  Piano,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { playSwaraTone } from '../utils/audio';
import {
  BASS_ACCIDENTAL_NOTES,
  BASS_NATURAL_NOTES,
  identifyWesternScalesAndChords,
  TREBLE_ACCIDENTAL_NOTES,
  TREBLE_NATURAL_NOTES,
  WESTERN_CHORDS,
  WESTERN_INTERVALS,
  WESTERN_NOTE_NAMES,
  type StaffNote,
} from '../utils/westernTheory';
import { PianoKeyboard } from './PianoKeyboard';
import { StaffDisplay } from './StaffDisplay';

type WesternSubMode = 'staff' | 'scales' | 'ear';
type ClefChoice = 'treble' | 'bass' | 'both';

const SCALE_PRESETS: { label: string; pitches: number[] }[] = [
  { label: 'C Major', pitches: [0, 2, 4, 5, 7, 9, 11] },
  { label: 'C Harmonic Minor', pitches: [0, 2, 3, 5, 7, 8, 11] },
  { label: 'D Dorian', pitches: [2, 4, 5, 7, 9, 11, 0] },
  { label: 'G7 Chord', pitches: [7, 11, 2, 5] },
  { label: 'C Minor Triad', pitches: [0, 3, 7] },
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface StaffQuestion {
  clef: 'treble' | 'bass';
  note: StaffNote;
}

function makeStaffQuestion(clefChoice: ClefChoice, withAccidentals: boolean): StaffQuestion {
  const clef: 'treble' | 'bass' =
    clefChoice === 'both' ? (Math.random() < 0.5 ? 'treble' : 'bass') : clefChoice;
  const pool =
    clef === 'treble'
      ? withAccidentals
        ? TREBLE_ACCIDENTAL_NOTES
        : TREBLE_NATURAL_NOTES
      : withAccidentals
        ? BASS_ACCIDENTAL_NOTES
        : BASS_NATURAL_NOTES;
  return { clef, note: pickRandom(pool) };
}

interface EarQuestion {
  kind: 'interval' | 'chord';
  rootMidi: number;
  label: string;
  semitones: number[]; // relative to rootMidi
  options: string[];
}

function makeEarQuestion(kind: 'interval' | 'chord'): EarQuestion {
  const rootMidi = 60 + Math.floor(Math.random() * 6); // C4..F4
  if (kind === 'interval') {
    const target = pickRandom(WESTERN_INTERVALS);
    const distractors = shuffle(
      WESTERN_INTERVALS.filter((i) => i.name !== target.name)
    ).slice(0, 3);
    return {
      kind: 'interval',
      rootMidi,
      label: target.name,
      semitones: [0, target.semitones],
      options: shuffle([target.name, ...distractors.map((d) => d.name)]),
    };
  }

  const target = pickRandom(WESTERN_CHORDS);
  const distractors = shuffle(
    WESTERN_CHORDS.filter((c) => c.name !== target.name)
  ).slice(0, 3);
  return {
    kind: 'chord',
    rootMidi,
    label: target.name,
    semitones: target.intervals,
    options: shuffle([target.name, ...distractors.map((d) => d.name)]),
  };
}

export const WesternClassical: React.FC = () => {
  const [subMode, setSubMode] = useState<WesternSubMode>('staff');

  // Staff Sight-Reading state
  const [clefChoice, setClefChoice] = useState<ClefChoice>('treble');
  const [withAccidentals, setWithAccidentals] = useState(false);
  const [staffQ, setStaffQ] = useState<StaffQuestion>(() =>
    makeStaffQuestion('treble', false)
  );
  const [staffGuessPc, setStaffGuessPc] = useState<number | null>(null);
  const [staffScore, setStaffScore] = useState(0);
  const [staffAttempts, setStaffAttempts] = useState(0);
  const [staffStreak, setStaffStreak] = useState(0);

  // Scale & Chord Finder state
  const [selectedPitches, setSelectedPitches] = useState<number[]>([0, 4, 7]);

  // Ear Training state
  const [earKind, setEarKind] = useState<'interval' | 'chord'>('interval');
  const [earQ, setEarQ] = useState<EarQuestion>(() => makeEarQuestion('interval'));
  const [earGuess, setEarGuess] = useState<string | null>(null);
  const [earScore, setEarScore] = useState(0);
  const [earAttempts, setEarAttempts] = useState(0);

  const targetPitchClass = ((staffQ.note.midi % 12) + 12) % 12;
  const staffAnswered = staffGuessPc !== null;
  const staffCorrect = staffGuessPc === targetPitchClass;

  const nextStaffQuestion = (nextClef = clefChoice, nextAcc = withAccidentals) => {
    setStaffQ(makeStaffQuestion(nextClef, nextAcc));
    setStaffGuessPc(null);
  };

  const handleStaffGuess = (pc: number) => {
    void playSwaraTone(pc, 60);
    if (staffAnswered) return;
    setStaffGuessPc(pc);
    setStaffAttempts((a) => a + 1);
    if (pc === targetPitchClass) {
      setStaffScore((s) => s + 1);
      setStaffStreak((st) => st + 1);
    } else {
      setStaffStreak(0);
    }
  };

  const handleToggleScalePitch = (pc: number) => {
    void playSwaraTone(pc, 60);
    setSelectedPitches((prev) =>
      prev.includes(pc) ? prev.filter((p) => p !== pc) : [...prev, pc].sort((a, b) => a - b)
    );
  };

  const westernMatches = useMemo(
    () => identifyWesternScalesAndChords(selectedPitches),
    [selectedPitches]
  );

  const playEarPrompt = (q = earQ) => {
    if (q.kind === 'interval') {
      void playSwaraTone(0, q.rootMidi, 0.55);
      window.setTimeout(() => {
        void playSwaraTone(q.semitones[1], q.rootMidi, 0.65);
      }, 420);
    } else {
      q.semitones.forEach((semi) => {
        void playSwaraTone(semi, q.rootMidi, 0.85);
      });
    }
  };

  const handleEarGuess = (choice: string) => {
    if (earGuess !== null) return;
    setEarGuess(choice);
    setEarAttempts((a) => a + 1);
    if (choice === earQ.label) {
      setEarScore((s) => s + 1);
    }
  };

  const nextEarQuestion = (nextKind = earKind) => {
    const q = makeEarQuestion(nextKind);
    setEarQ(q);
    setEarGuess(null);
    playEarPrompt(q);
  };

  return (
    <div className="space-y-6">
      {/* Clean Header & Sub-mode Switcher */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900 sm:text-3xl">
              Western Classical Trainer
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Practice staff sight-reading, identify scales, modes &amp; chords, and train
              your ear on intervals.
            </p>
          </div>

          {subMode === 'staff' && (
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-800">
                <Award className="h-3.5 w-3.5 text-[#B44329]" />
                {staffScore}/{staffAttempts}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-800">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                Streak: {staffStreak}
              </span>
            </div>
          )}

          {subMode === 'ear' && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-800">
              <Award className="h-3.5 w-3.5 text-[#B44329]" />
              Score: {earScore}/{earAttempts}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-zinc-100 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setSubMode('staff')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                subMode === 'staff'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              Staff Reading
            </button>
            <button
              type="button"
              onClick={() => setSubMode('scales')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                subMode === 'scales'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Piano className="h-3.5 w-3.5" />
              Scales &amp; Chords
            </button>
            <button
              type="button"
              onClick={() => setSubMode('ear')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                subMode === 'ear'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Ear className="h-3.5 w-3.5" />
              Interval &amp; Chord Ear
            </button>
          </div>

          {subMode === 'staff' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="inline-flex rounded-xl bg-zinc-100 p-1 font-medium">
                {(['treble', 'bass', 'both'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setClefChoice(c);
                      nextStaffQuestion(c, withAccidentals);
                    }}
                    className={`rounded-lg px-2.5 py-1 capitalize transition ${
                      clefChoice === c
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {c === 'both' ? 'Treble + Bass' : `${c} Clef`}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !withAccidentals;
                  setWithAccidentals(next);
                  nextStaffQuestion(clefChoice, next);
                }}
                className={`rounded-xl border px-3 py-1.5 font-medium transition ${
                  withAccidentals
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                ♯ / ♭ Accidentals
              </button>
            </div>
          )}

          {subMode === 'ear' && (
            <div className="inline-flex rounded-xl bg-zinc-100 p-1 text-xs font-medium">
              {(['interval', 'chord'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setEarKind(k);
                    nextEarQuestion(k);
                  }}
                  className={`rounded-lg px-3 py-1 capitalize transition ${
                    earKind === k
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {k}s
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 1. Staff Sight-Reading */}
      {subMode === 'staff' && (
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {staffQ.clef} Clef Sight-Reading
              </span>
              <h3 className="mt-0.5 text-lg font-semibold text-zinc-900">
                Identify this note on the keyboard or buttons below
              </h3>
            </div>
            <button
              type="button"
              onClick={() => void playSwaraTone(staffQ.note.midi - 60, 60)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-200"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Hear Note
            </button>
          </div>

          <div className="my-6">
            <StaffDisplay clef={staffQ.clef} note={staffQ.note} />
          </div>

          {/* Quick Note Letter Buttons (when naturals) + Interactive Piano */}
          {!withAccidentals && (
            <div className="mb-5 flex flex-wrap justify-center gap-2">
              {(['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const).map((letter) => {
                const pc = WESTERN_NOTE_NAMES.indexOf(letter);
                const isSelected = staffGuessPc === pc;
                const isRight = pc === targetPitchClass;
                let cls = 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50';
                if (staffAnswered) {
                  if (isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (isSelected) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                }
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={staffAnswered}
                    onClick={() => handleStaffGuess(pc)}
                    className={`h-10 w-10 rounded-xl border text-sm font-semibold transition ${cls}`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          )}

          <PianoKeyboard
            selectedPitchClasses={
              staffAnswered
                ? [targetPitchClass]
                : staffGuessPc !== null
                  ? [staffGuessPc]
                  : []
            }
            interactive={!staffAnswered}
            onTogglePitchClass={handleStaffGuess}
          />

          {staffAnswered && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
              <div
                className={`text-sm font-semibold ${
                  staffCorrect ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {staffCorrect
                  ? `Correct! That is ${staffQ.note.label}.`
                  : `That note is ${staffQ.note.label} (${WESTERN_NOTE_NAMES[targetPitchClass]}).`}
              </div>
              <button
                type="button"
                onClick={() => nextStaffQuestion()}
                className="rounded-xl bg-[#B44329] px-4 py-2 text-xs font-semibold text-white hover:bg-[#993721]"
              >
                Next Note →
              </button>
            </div>
          )}
        </section>
      )}

      {/* 2. Scale, Mode & Chord Identifier */}
      {subMode === 'scales' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-zinc-900">
                  Tap keys to identify Western Scales, Modes &amp; Chords
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Selected:{' '}
                  <span className="font-swara font-semibold text-zinc-800">
                    {selectedPitches.length > 0
                      ? selectedPitches.map((p) => WESTERN_NOTE_NAMES[p]).join('  ')
                      : 'None'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPitches([])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-400">Presets:</span>
              {SCALE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSelectedPitches(preset.pitches)}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="mt-5">
              <PianoKeyboard
                selectedPitchClasses={selectedPitches}
                onTogglePitchClass={handleToggleScalePitch}
              />
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-semibold text-zinc-900">
              Matches ({westernMatches.length})
            </h3>
            {westernMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">
                Tap at least 3 notes on the keyboard to identify a triad, 7th chord, or
                7-note scale/mode.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {westernMatches.map((m) => (
                  <div
                    key={m.title}
                    className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs"
                  >
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      {m.kind}
                    </div>
                    <div className="mt-1 text-base font-semibold text-zinc-900">
                      {m.title}
                    </div>
                    <div className="mt-2 font-swara text-xs text-zinc-600">
                      {m.notes.join('  ')}
                    </div>
                    {m.carnaticEquivalent && (
                      <div className="mt-2.5 border-t border-zinc-100 pt-2 text-xs text-[#B44329]">
                        Carnatic: <strong>{m.carnaticEquivalent}</strong>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. Interval & Chord Ear Training */}
      {subMode === 'ear' && (
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {earQ.kind === 'interval' ? 'Interval' : 'Chord'} Ear Training
              </span>
              <h3 className="mt-1 text-xl font-semibold text-zinc-900">
                Listen and identify the {earQ.kind}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => playEarPrompt()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B44329] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#993721]"
            >
              <Play className="h-4 w-4 fill-current" />
              Play {earQ.kind === 'interval' ? 'Interval' : 'Chord'}
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {earQ.options.map((opt) => {
              const isSelected = earGuess === opt;
              const isRight = opt === earQ.label;
              let cls =
                'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50';
              if (earGuess !== null) {
                if (isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                else if (isSelected) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                else cls = 'border-zinc-100 bg-zinc-50/50 text-zinc-400';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={earGuess !== null}
                  onClick={() => handleEarGuess(opt)}
                  className={`flex items-center justify-between rounded-xl border p-4 text-left text-base font-semibold transition ${cls}`}
                >
                  <span>{opt}</span>
                  {earGuess !== null && isRight && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  )}
                  {earGuess !== null && isSelected && !isRight && (
                    <XCircle className="h-5 w-5 text-rose-500" />
                  )}
                </button>
              );
            })}
          </div>

          {earGuess !== null && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
              <div
                className={`text-sm font-semibold ${
                  earGuess === earQ.label ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {earGuess === earQ.label
                  ? `Correct! That was a ${earQ.label}.`
                  : `That was a ${earQ.label}.`}
              </div>
              <button
                type="button"
                onClick={() => nextEarQuestion()}
                className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Next {earQ.kind === 'interval' ? 'Interval' : 'Chord'} →
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
