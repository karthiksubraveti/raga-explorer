import React from 'react';
import { SEMITONE_TO_SWARAS, WESTERN_NOTES } from '../utils/musicTheory';

interface PianoKeyboardProps {
  selectedPitchClasses: number[];
  tonicOffset?: number; // 0 = C, 1 = C#, ..., 11 = B
  interactive?: boolean;
  compact?: boolean;
  activeSemitone?: number | null;
  onTogglePitchClass?: (semitone: number) => void;
}

interface KeyDef {
  semitone: number; // 0..12 relative to tonic (12 is upper Sa)
  isBlack: boolean;
  whiteIndex: number; // position among white keys
}

// Standard 13-key layout relative to C (0..12)
const KEY_LAYOUT: KeyDef[] = [
  { semitone: 0, isBlack: false, whiteIndex: 0 },
  { semitone: 1, isBlack: true, whiteIndex: 0 },
  { semitone: 2, isBlack: false, whiteIndex: 1 },
  { semitone: 3, isBlack: true, whiteIndex: 1 },
  { semitone: 4, isBlack: false, whiteIndex: 2 },
  { semitone: 5, isBlack: false, whiteIndex: 3 },
  { semitone: 6, isBlack: true, whiteIndex: 3 },
  { semitone: 7, isBlack: false, whiteIndex: 4 },
  { semitone: 8, isBlack: true, whiteIndex: 4 },
  { semitone: 9, isBlack: false, whiteIndex: 5 },
  { semitone: 10, isBlack: true, whiteIndex: 5 },
  { semitone: 11, isBlack: false, whiteIndex: 6 },
  { semitone: 12, isBlack: false, whiteIndex: 7 },
];

const WHITE_KEYS = KEY_LAYOUT.filter((k) => !k.isBlack);
const BLACK_KEYS = KEY_LAYOUT.filter((k) => k.isBlack);

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  selectedPitchClasses,
  tonicOffset = 0,
  interactive = true,
  compact = false,
  activeSemitone = null,
  onTogglePitchClass,
}) => {
  const selectedSet = new Set(selectedPitchClasses);

  const getPrimarySwara = (semi: number) => {
    if (semi === 12) return "S'";
    return (SEMITONE_TO_SWARAS[semi] ?? [])[0] ?? '';
  };

  const getSecondarySwara = (semi: number) => {
    if (semi === 12) return '';
    const swaras = SEMITONE_TO_SWARAS[semi] ?? [];
    return swaras.length > 1 ? `/${swaras[1]}` : '';
  };

  const getWesternLabel = (semi: number) => {
    const idx = (tonicOffset + semi) % 12;
    return WESTERN_NOTES[idx];
  };

  const heightClass = compact ? 'h-24' : 'h-36 sm:h-48';
  const blackHeightClass = compact ? 'h-14' : 'h-[58%]';

  return (
    <div className="w-full select-none pb-1">
      <div
        className={`relative mx-auto flex w-full ${
          compact ? 'max-w-md' : 'max-w-2xl'
        } ${heightClass} rounded-xl border border-zinc-200 bg-zinc-100 p-1 sm:p-1.5`}
      >
        {/* White Keys */}
        <div className="relative flex h-full w-full gap-0.5 sm:gap-1">
          {WHITE_KEYS.map((key) => {
            const pc = key.semitone % 12;
            const isSelected = selectedSet.has(pc);
            const isPlaying =
              activeSemitone !== null && activeSemitone === key.semitone;
            const isTonic = pc === 0;

            return (
              <button
                key={key.semitone}
                type="button"
                disabled={!interactive}
                onClick={() => interactive && onTogglePitchClass?.(pc)}
                aria-pressed={isSelected}
                aria-label={`${getPrimarySwara(key.semitone)}${getSecondarySwara(key.semitone)} (${getWesternLabel(key.semitone)})`}
                className={`group relative flex flex-1 touch-manipulation flex-col items-center justify-end rounded-b-lg border transition-all duration-150 ${
                  interactive ? 'cursor-pointer active:translate-y-0.5' : 'cursor-default'
                } ${
                  isPlaying
                    ? 'border-amber-500 bg-amber-200 text-amber-950 shadow-sm'
                    : isSelected
                      ? isTonic
                        ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                        : 'border-[#B44329]/50 bg-[#FDF0ED] text-[#9B331D] shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                } ${compact ? 'pb-1.5' : 'pb-1.5 sm:pb-2.5'}`}
              >
                <span
                  className={`font-swara whitespace-nowrap font-semibold leading-tight ${
                    compact ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-sm'
                  }`}
                >
                  {getPrimarySwara(key.semitone)}
                  <span className="hidden sm:inline">{getSecondarySwara(key.semitone)}</span>
                </span>
                {!compact && (
                  <span
                    className={`mt-0.5 text-[9px] font-medium sm:text-[10px] ${
                      isSelected && isTonic
                        ? 'text-zinc-300'
                        : isSelected
                          ? 'text-[#B44329]/80'
                          : 'text-zinc-400'
                    }`}
                  >
                    {getWesternLabel(key.semitone)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Black Keys overlay */}
        <div className="pointer-events-none absolute inset-x-1 top-1 bottom-1 flex sm:inset-x-1.5 sm:top-1.5 sm:bottom-1.5">
          {BLACK_KEYS.map((key) => {
            const pc = key.semitone % 12;
            const isSelected = selectedSet.has(pc);
            const isPlaying =
              activeSemitone !== null && activeSemitone === key.semitone;
            // Position relative to 8 white keys (each 12.5% wide)
            const leftPercent = ((key.whiteIndex + 1) / WHITE_KEYS.length) * 100;

            return (
              <button
                key={key.semitone}
                type="button"
                disabled={!interactive}
                onClick={() => interactive && onTogglePitchClass?.(pc)}
                aria-pressed={isSelected}
                aria-label={`${getPrimarySwara(key.semitone)}${getSecondarySwara(key.semitone)} (${getWesternLabel(key.semitone)})`}
                style={{
                  left: `calc(${leftPercent}% - ${compact ? '4.8%' : '5%'})`,
                  width: compact ? '9.6%' : '10%',
                }}
                className={`pointer-events-auto absolute top-0 z-10 flex touch-manipulation flex-col items-center justify-end rounded-b-lg border transition-all duration-150 ${blackHeightClass} ${
                  interactive ? 'cursor-pointer active:translate-y-0.5' : 'cursor-default'
                } ${
                  isPlaying
                    ? 'border-amber-500 bg-amber-400 text-amber-950 shadow-md'
                    : isSelected
                      ? 'border-[#B44329] bg-[#B44329] text-white shadow-md'
                      : 'border-zinc-900 bg-zinc-800 text-zinc-200 shadow-sm hover:bg-zinc-700'
                } ${compact ? 'pb-1' : 'pb-1.5 sm:pb-2'}`}
              >
                <span
                  className={`font-swara whitespace-nowrap text-center font-semibold leading-tight ${
                    compact ? 'text-[8px]' : 'text-[9px] sm:text-[11px]'
                  }`}
                >
                  {getPrimarySwara(key.semitone)}
                  <span className="hidden sm:inline">{getSecondarySwara(key.semitone)}</span>
                </span>
                {!compact && (
                  <span
                    className={`mt-0.5 text-[8px] sm:text-[9px] ${
                      isSelected ? 'text-white/85' : 'text-zinc-400'
                    }`}
                  >
                    {getWesternLabel(key.semitone)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
