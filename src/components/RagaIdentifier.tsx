import React, { useMemo, useState } from 'react';
import {
  Music2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  Layers,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import type { MovieSong, Raga, SwaraId } from '../types/raga';
import { ALL_RAGAS, MELAKARTHA_BY_NUMBER } from '../data/ragas';
import {
  identifyRagas,
  SEMITONE_TO_SWARAS,
  SWARA_BY_ID,
  SWARA_LIST,
  WESTERN_NOTES,
} from '../utils/musicTheory';
import { playSwaraTone } from '../utils/audio';
import { PianoKeyboard } from './PianoKeyboard';

interface RagaIdentifierProps {
  songsByRaga: Record<string, MovieSong[]>;
  onSelectRaga: (raga: Raga) => void;
}

const SWARA_GROUPS: { label: string; swaras: SwaraId[] }[] = [
  { label: 'Sa', swaras: ['S'] },
  { label: 'Ri', swaras: ['R1', 'R2', 'R3'] },
  { label: 'Ga', swaras: ['G1', 'G2', 'G3'] },
  { label: 'Ma', swaras: ['M1', 'M2'] },
  { label: 'Pa', swaras: ['P'] },
  { label: 'Da', swaras: ['D1', 'D2', 'D3'] },
  { label: 'Ni', swaras: ['N1', 'N2', 'N3'] },
];

const PRESET_SCALES: { name: string; swaras: SwaraId[] }[] = [
  { name: 'Mohanam', swaras: ['S', 'R2', 'G3', 'P', 'D2'] },
  { name: 'Kalyani (#65)', swaras: ['S', 'R2', 'G3', 'M2', 'P', 'D2', 'N3'] },
  { name: 'Mayamalavagowla (#15)', swaras: ['S', 'R1', 'G3', 'M1', 'P', 'D1', 'N3'] },
  { name: 'Keeravani (#21)', swaras: ['S', 'R2', 'G2', 'M1', 'P', 'D1', 'N3'] },
  { name: 'Hindolam', swaras: ['S', 'G2', 'M1', 'D1', 'N2'] },
  { name: 'Hamsadhwani', swaras: ['S', 'R2', 'G3', 'P', 'N3'] },
  { name: 'Charukesi (#26)', swaras: ['S', 'R2', 'G3', 'M1', 'P', 'D1', 'N2'] },
  { name: 'Nata (Vivadi)', swaras: ['S', 'R3', 'G3', 'M1', 'P', 'D3', 'N3'] },
];

export const RagaIdentifier: React.FC<RagaIdentifierProps> = ({
  songsByRaga,
  onSelectRaga,
}) => {
  const [selectedSwaras, setSelectedSwaras] = useState<SwaraId[]>([
    'S',
    'R2',
    'G3',
    'P',
    'D2',
  ]);
  const [selectedPitchClasses, setSelectedPitchClasses] = useState<number[]>([
    0, 2, 4, 7, 9,
  ]);
  const [matchMode, setMatchMode] = useState<'pitch' | 'swara'>('swara');
  const [tonicOffset, setTonicOffset] = useState<number>(0); // 0 = C (1 Kattai)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [kindFilter, setKindFilter] = useState<'all' | 'melakartha' | 'janya'>('all');

  const handleTogglePitchClass = (semitone: number) => {
    setMatchMode('pitch');
    if (soundEnabled) {
      playSwaraTone(semitone, 60 + tonicOffset);
    }

    setSelectedPitchClasses((prev) => {
      const exists = prev.includes(semitone);
      if (semitone === 0 && exists && prev.length === 1) return prev;
      const next = exists
        ? prev.filter((p) => p !== semitone)
        : [...prev, semitone].sort((a, b) => a - b);

      // Sync representative swaras cleanly
      const nextSwaras: SwaraId[] = [];
      for (const pc of next) {
        const candidates = SEMITONE_TO_SWARAS[pc];
        // Keep existing selected swara if one already occupies this pitch class
        const existing = candidates.find((c) => selectedSwaras.includes(c));
        nextSwaras.push(existing ?? candidates[0]);
      }
      setSelectedSwaras(nextSwaras);
      return next;
    });
  };

  const handleToggleSwara = (swara: SwaraId) => {
    setMatchMode('swara');
    const semi = SWARA_BY_ID[swara].semitone;
    if (soundEnabled) {
      playSwaraTone(semi, 60 + tonicOffset);
    }

    setSelectedSwaras((prev) => {
      const exists = prev.includes(swara);
      if (swara === 'S' && exists && prev.length === 1) return prev;
      const next = exists
        ? prev.filter((s) => s !== swara)
        : [...prev, swara].sort(
            (a, b) =>
              SWARA_LIST.findIndex((x) => x.id === a) -
              SWARA_LIST.findIndex((x) => x.id === b)
          );

      const nextPitchClasses = Array.from(
        new Set(next.map((s) => SWARA_BY_ID[s].semitone))
      ).sort((a, b) => a - b);
      setSelectedPitchClasses(nextPitchClasses);
      return next;
    });
  };

  const applyPreset = (swaras: SwaraId[]) => {
    setMatchMode('swara');
    setSelectedSwaras(swaras);
    setSelectedPitchClasses(
      Array.from(new Set(swaras.map((s) => SWARA_BY_ID[s].semitone))).sort((a, b) => a - b)
    );
    if (soundEnabled) {
      playSwaraTone(0, 60 + tonicOffset, 0.35);
    }
  };

  const handleReset = () => {
    setSelectedSwaras(['S']);
    setSelectedPitchClasses([0]);
  };

  const matches = useMemo(() => {
    const raw = identifyRagas(ALL_RAGAS, selectedPitchClasses, selectedSwaras, matchMode);
    if (kindFilter === 'all') return raw;
    return raw.filter((m) => m.raga.kind === kindFilter);
  }, [selectedPitchClasses, selectedSwaras, matchMode, kindFilter]);

  const exactMatches = useMemo(
    () => matches.filter((m) => m.matchType === 'exact'),
    [matches]
  );
  const supersetMatches = useMemo(
    () => matches.filter((m) => m.matchType === 'superset'),
    [matches]
  );
  const subsetMatches = useMemo(
    () => matches.filter((m) => m.matchType === 'subset'),
    [matches]
  );

  return (
    <div className="space-y-8">
      {/* Interactive Instrument Panel */}
      <section className="rounded-2xl border border-[#E5D9C8] bg-[#FFFDF9] p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE6D8] pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FBEAE3] px-3 py-1 text-xs font-semibold text-[#9B331D]">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Raga Finder
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1E1915] sm:text-3xl">
              Identify Any Melakartha or Derived Raga
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#63564A]">
              Tap keys on the keyboard or select Carnatic swarasthanas below. Exact scales,
              parent Melakarthas, and derived Janya ragas update instantly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Shruti / Tonic selector */}
            <label className="flex items-center gap-1.5 rounded-lg border border-[#DFD2C0] bg-[#FAF6F0] px-2.5 py-1.5 text-xs font-medium text-[#52463B]">
              <span>Sa (Shruti):</span>
              <select
                value={tonicOffset}
                onChange={(e) => setTonicOffset(Number(e.target.value))}
                className="bg-transparent font-semibold text-[#1E1915] focus:outline-none"
              >
                {WESTERN_NOTES.map((note, idx) => (
                  <option key={note} value={idx}>
                    {note}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                soundEnabled
                  ? 'border-[#D9C4AA] bg-[#FAF6F0] text-[#4C3F33] hover:bg-[#F2E9DC]'
                  : 'border-[#E6DDD0] bg-white text-[#8B7D6F]'
              }`}
              title="Toggle note preview sound"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#A63A24]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              {soundEnabled ? 'Sound On' : 'Muted'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD2C0] bg-white px-3 py-1.5 text-xs font-semibold text-[#5C4E42] transition hover:bg-[#F6EFE5]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Preset Quick Scales */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8C7B6B]">
            Try a scale:
          </span>
          {PRESET_SCALES.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => applyPreset(preset.swaras)}
              className="rounded-full border border-[#E4D8C7] bg-[#FAF6F0] px-3 py-1 text-xs font-medium text-[#4A3F35] transition hover:border-[#B44329]/50 hover:bg-[#FBEAE3] hover:text-[#8C2D19]"
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Piano Keyboard */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7A6B5D]">
              1. Piano Keyboard (12 Semitones)
            </span>
            <span className="font-swara text-xs text-[#8C7B6B]">
              {selectedPitchClasses.length} pitch{' '}
              {selectedPitchClasses.length === 1 ? 'class' : 'classes'} selected
            </span>
          </div>
          <PianoKeyboard
            selectedPitchClasses={selectedPitchClasses}
            tonicOffset={tonicOffset}
            onTogglePitchClass={handleTogglePitchClass}
          />
        </div>

        {/* 16-Swara Carnatic Picker */}
        <div className="mt-6 border-t border-[#EFE6D8] pt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7A6B5D]">
              2. Carnatic 16-Swarasthana Picker (Supports Vivadi &amp; Bhashanga)
            </span>
            <div className="inline-flex rounded-lg border border-[#E3D6C4] bg-[#FAF6F0] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMatchMode('swara')}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  matchMode === 'swara'
                    ? 'bg-[#A63A24] text-white shadow-xs'
                    : 'text-[#6A5C4F] hover:text-[#1E1915]'
                }`}
              >
                Exact Swaras
              </button>
              <button
                type="button"
                onClick={() => setMatchMode('pitch')}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  matchMode === 'pitch'
                    ? 'bg-[#A63A24] text-white shadow-xs'
                    : 'text-[#6A5C4F] hover:text-[#1E1915]'
                }`}
              >
                Keyboard Semitones
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {SWARA_GROUPS.map((group) => (
              <div
                key={group.label}
                className="rounded-xl border border-[#EAE0D2] bg-[#FAF6F0]/70 p-2.5"
              >
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#8C7B6B]">
                  {group.label}
                </div>
                <div className="flex flex-col gap-1.5">
                  {group.swaras.map((swId) => {
                    const meta = SWARA_BY_ID[swId];
                    const active =
                      matchMode === 'swara'
                        ? selectedSwaras.includes(swId)
                        : selectedPitchClasses.includes(meta.semitone);

                    return (
                      <button
                        key={swId}
                        type="button"
                        onClick={() => handleToggleSwara(swId)}
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left transition ${
                          active
                            ? 'border-[#A63A24] bg-[#A63A24] text-white shadow-xs'
                            : 'border-[#E2D6C5] bg-white text-[#382F28] hover:border-[#C7B39B] hover:bg-[#FBF6EE]'
                        }`}
                      >
                        <span className="font-swara text-xs font-bold">{swId}</span>
                        <span
                          className={`text-[10px] ${
                            active ? 'text-white/80' : 'text-[#8C7B6B]'
                          }`}
                        >
                          {WESTERN_NOTES[(tonicOffset + meta.semitone) % 12]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Active Selection Summary Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F5EEE3] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#6F6052]">Selected Scale:</span>
              <span className="font-swara text-sm font-semibold text-[#8C2D19]">
                {matchMode === 'swara'
                  ? selectedSwaras.join('  ')
                  : selectedPitchClasses
                      .map((pc) => SEMITONE_TO_SWARAS[pc].join('/'))
                      .join('  ')}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#7D6E5E]" />
              {(['all', 'melakartha', 'janya'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`rounded-full px-2.5 py-1 font-semibold capitalize transition ${
                    kindFilter === k
                      ? 'bg-[#1F4E5F] text-white'
                      : 'bg-white text-[#5E5146] hover:bg-[#EDE3D4]'
                  }`}
                >
                  {k === 'all' ? 'All Ragas' : k === 'melakartha' ? 'Melakarthas' : 'Janyas'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="space-y-6">
        {/* Exact Matches */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-xl font-semibold text-[#1E1915]">
              <CheckCircle2 className="h-5 w-5 text-[#A63A24]" />
              Exact Scale Matches
              <span className="rounded-full bg-[#FBEAE3] px-2.5 py-0.5 font-sans text-xs font-bold text-[#9B331D]">
                {exactMatches.length}
              </span>
            </h3>
          </div>

          {exactMatches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8CBB8] bg-[#FFFDF9] p-6 text-center text-sm text-[#6E6052]">
              No raga matches this exact set of notes yet. Check the{' '}
              <span className="font-semibold text-[#1E1915]">Containing Ragas</span> below to
              see which Melakarthas or Janyas include all of your selected notes!
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {exactMatches.map(({ raga }) => (
                <MatchCard
                  key={raga.id}
                  raga={raga}
                  badge="Exact Match"
                  badgeClass="bg-[#A63A24] text-white"
                  songCount={(songsByRaga[raga.id] ?? []).length}
                  onSelect={() => onSelectRaga(raga)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Superset Matches (Ragas containing all selected notes) */}
        {supersetMatches.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-[#1E1915]">
                <Layers className="h-5 w-5 text-[#1F4E5F]" />
                Ragas Containing All Your Selected Notes
                <span className="rounded-full bg-[#E5F0F4] px-2.5 py-0.5 font-sans text-xs font-bold text-[#1F4E5F]">
                  {supersetMatches.length}
                </span>
              </h3>
              <span className="hidden text-xs text-[#7D6E5E] sm:inline">
                Sorted by closest note count
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {supersetMatches.slice(0, 18).map(({ raga, missingFromSelection }) => (
                <MatchCard
                  key={raga.id}
                  raga={raga}
                  badge={`+${missingFromSelection} more note${missingFromSelection > 1 ? 's' : ''}`}
                  badgeClass="bg-[#E6F0F4] text-[#1F4E5F]"
                  songCount={(songsByRaga[raga.id] ?? []).length}
                  onSelect={() => onSelectRaga(raga)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Subset Matches (Derived Janyas contained inside selected notes) */}
        {subsetMatches.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-[#1E1915]">
                <Music2 className="h-5 w-5 text-[#B47B1E]" />
                Derived Scales Contained Within Your Notes
                <span className="rounded-full bg-[#FBF1DC] px-2.5 py-0.5 font-sans text-xs font-bold text-[#8B5D10]">
                  {subsetMatches.length}
                </span>
              </h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subsetMatches.slice(0, 15).map(({ raga }) => (
                <MatchCard
                  key={raga.id}
                  raga={raga}
                  badge={`${raga.swaras.length}-note scale`}
                  badgeClass="bg-[#FBF1DC] text-[#8B5D10]"
                  songCount={(songsByRaga[raga.id] ?? []).length}
                  onSelect={() => onSelectRaga(raga)}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

interface MatchCardProps {
  raga: Raga;
  badge: string;
  badgeClass: string;
  songCount: number;
  onSelect: () => void;
}

const MatchCard: React.FC<MatchCardProps> = ({
  raga,
  badge,
  badgeClass,
  songCount,
  onSelect,
}) => {
  const parent = MELAKARTHA_BY_NUMBER[raga.melakarthaNumber];

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex flex-col justify-between rounded-xl border border-[#E5D9C8] bg-[#FFFDF9] p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#C58E6C] hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  raga.kind === 'melakartha'
                    ? 'bg-[#FBEAE3] text-[#9B331D]'
                    : 'bg-[#E5F0F4] text-[#1F4E5F]'
                }`}
              >
                {raga.kind === 'melakartha'
                  ? `Mela #${raga.melakarthaNumber}`
                  : `Janya · #${raga.melakarthaNumber}`}
              </span>
              {raga.isBhashanga && (
                <span className="rounded bg-[#F6E9CE] px-1.5 py-0.5 text-[10px] font-semibold text-[#8A5A10]">
                  Bhashanga
                </span>
              )}
              {raga.isVakra && (
                <span className="rounded bg-[#EFE7F4] px-1.5 py-0.5 text-[10px] font-semibold text-[#5E3A7A]">
                  Vakra
                </span>
              )}
            </div>
            <h4 className="mt-1.5 text-lg font-semibold text-[#1E1915] group-hover:text-[#A63A24]">
              {raga.name}
            </h4>
            {raga.kind === 'janya' && parent && (
              <p className="text-xs text-[#7D6E5E]">Parent: {parent.name}</p>
            )}
          </div>

          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
            {badge}
          </span>
        </div>

        <div className="mt-3 space-y-1 rounded-lg bg-[#FAF6F0] px-3 py-2 font-swara text-xs text-[#43372D]">
          <div className="truncate">
            <span className="mr-1.5 text-[10px] font-sans font-bold text-[#8E7D6C]">↑</span>
            {raga.arohanam.join(' ')}
          </div>
          <div className="truncate">
            <span className="mr-1.5 text-[10px] font-sans font-bold text-[#8E7D6C]">↓</span>
            {raga.avarohanam.join(' ')}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-[#7D6E5E]">
        <span>
          {songCount > 0 ? (
            <strong className="font-semibold text-[#A63A24]">
              {songCount} movie {songCount === 1 ? 'song' : 'songs'}
            </strong>
          ) : (
            raga.scalePattern
          )}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#1F4E5F] opacity-80 transition group-hover:translate-x-0.5 group-hover:opacity-100">
          Explore <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
};
