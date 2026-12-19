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

  const getSwaraLabel = (semi: number) => {
    if (semi === 12) return "S'";
    const swaras = SEMITONE_TO_SWARAS[semi] ?? [];
    return swaras.join('/');
  };

  const getWesternLabel = (semi: number) => {
    const idx = (tonicOffset + semi) % 12;
    return WESTERN_NOTES[idx];
  };

  const heightClass = compact ? 'h-24' : 'h-44 sm:h-48';
  const blackHeightClass = compact ? 'h-14' : 'h-26 sm:h-28';

  return (
    <div className="w-full select-none overflow-x-auto pb-1">
      <div
        className={`relative mx-auto flex w-full ${
          compact ? 'max-w-md' : 'max-w-2xl min-w-[340px]'
        } ${heightClass} rounded-xl border border-[#D8CBB8] bg-[#E9DFD1] p-1.5 shadow-inner`}
      >
        {/* White Keys */}
        <div className="relative flex h-full w-full gap-1">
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
                aria-label={`${getSwaraLabel(key.semitone)} (${getWesternLabel(key.semitone)})`}
                className={`group relative flex flex-1 flex-col items-center justify-end rounded-b-lg border transition-all duration-150 ${
                  interactive ? 'cursor-pointer active:translate-y-0.5' : 'cursor-default'
                } ${
                  isPlaying
                    ? 'border-[#C28B2C] bg-[#F6D38B] text-[#4A2508] shadow-md'
                    : isSelected
                      ? isTonic
                        ? 'border-[#8C2D19] bg-[#B44329] text-white shadow-sm'
                        : 'border-[#B44329]/70 bg-[#FBE5DC] text-[#7D2614] shadow-sm'
                      : 'border-[#D5C9B9] bg-[#FFFDF9] text-[#5E5146] hover:bg-[#F7F1E7]'
                } ${compact ? 'pb-1.5' : 'pb-2.5'}`}
              >
                <span
                  className={`font-swara font-semibold leading-tight ${
                    compact ? 'text-[10px]' : 'text-xs sm:text-sm'
                  }`}
                >
                  {getSwaraLabel(key.semitone)}
                </span>
                {!compact && (
                  <span
                    className={`mt-0.5 text-[10px] font-medium ${
                      isSelected && isTonic
                        ? 'text-white/80'
                        : isSelected
                          ? 'text-[#A63A24]/80'
                          : 'text-[#8C7E70]'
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
        <div className="pointer-events-none absolute inset-x-1.5 top-1.5 flex">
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
                aria-label={`${getSwaraLabel(key.semitone)} (${getWesternLabel(key.semitone)})`}
                style={{
                  left: `calc(${leftPercent}% - ${compact ? '4.8%' : '5.2%'})`,
                  width: compact ? '9.6%' : '10.4%',
                }}
                className={`pointer-events-auto absolute top-0 z-10 flex flex-col items-center justify-end rounded-b-lg border transition-all duration-150 ${blackHeightClass} ${
                  interactive ? 'cursor-pointer active:translate-y-0.5' : 'cursor-default'
                } ${
                  isPlaying
                    ? 'border-[#C28B2C] bg-[#E8B143] text-[#2C1804] shadow-lg'
                    : isSelected
                      ? 'border-[#F3C5B6] bg-[#9E3520] text-white shadow-md'
                      : 'border-[#1A1410] bg-[#2B231D] text-[#E6DDD1] shadow-md hover:bg-[#3B312A]'
                } ${compact ? 'pb-1' : 'pb-2'}`}
              >
                <span
                  className={`font-swara text-center font-semibold leading-tight ${
                    compact ? 'text-[8px]' : 'text-[10px] sm:text-[11px]'
                  }`}
                >
                  {getSwaraLabel(key.semitone)}
                </span>
                {!compact && (
                  <span
                    className={`mt-0.5 text-[9px] ${
                      isSelected ? 'text-white/80' : 'text-[#A89A8B]'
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
