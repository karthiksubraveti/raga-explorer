import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  GitBranch,
  Music,
  Play,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type { MovieSong, Raga } from '../types/raga';
import { JANYAS_BY_MELAKARTHA, MELAKARTHA_BY_NUMBER } from '../data/ragas';
import { SWARA_BY_ID } from '../utils/musicTheory';
import { playScalePreview } from '../utils/audio';
import type { SongOverride } from '../utils/storage';
import { PianoKeyboard } from './PianoKeyboard';
import { InlineSongPlayer } from './InlineSongPlayer';

interface RagaDetailModalProps {
  raga: Raga | null;
  songsByRaga: Record<string, MovieSong[]>;
  overrides: Record<string, SongOverride>;
  onUpdateSongOverride: (songId: string, override: SongOverride) => void;
  onClose: () => void;
  onSelectRaga: (raga: Raga) => void;
}

const SWARA_SEMITONE_MAP: Record<string, number> = Object.fromEntries(
  Object.entries(SWARA_BY_ID).map(([k, v]) => [k, v.semitone])
);

export const RagaDetailModal: React.FC<RagaDetailModalProps> = ({
  raga,
  songsByRaga,
  overrides,
  onUpdateSongOverride,
  onClose,
  onSelectRaga,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);
  const [activeNoteTokenIdx, setActiveNoteTokenIdx] = useState<number | null>(null);
  const stopPlaybackRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stopPlaybackRef.current?.();
    setIsPlaying(false);
    setPlayingSongId(null);
    setActiveNoteTokenIdx(null);
  }, [raga?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopPlaybackRef.current?.();
    };
  }, [onClose]);

  if (!raga) return null;

  const parentMela = MELAKARTHA_BY_NUMBER[raga.melakarthaNumber];
  const derivedJanyas =
    raga.kind === 'melakartha'
      ? JANYAS_BY_MELAKARTHA[raga.melakarthaNumber] ?? []
      : [];
  const songs = songsByRaga[raga.id] ?? [];

  const combinedScaleTokens = [...raga.arohanam, ...raga.avarohanam];

  const handleTogglePlayScale = () => {
    if (isPlaying) {
      stopPlaybackRef.current?.();
      setIsPlaying(false);
      setActiveNoteTokenIdx(null);
      return;
    }

    setIsPlaying(true);
    stopPlaybackRef.current = playScalePreview(
      combinedScaleTokens,
      SWARA_SEMITONE_MAP,
      60,
      270,
      (idx) => {
        setActiveNoteTokenIdx(idx);
        if (idx === null) {
          setIsPlaying(false);
        }
      }
    );
  };

  let activeSemitone: number | null = null;
  if (activeNoteTokenIdx !== null && combinedScaleTokens[activeNoteTokenIdx]) {
    const tok = combinedScaleTokens[activeNoteTokenIdx];
    const base = tok.replace(/['.]/g, '');
    const semi = SWARA_SEMITONE_MAP[base] ?? 0;
    activeSemitone = tok.endsWith("'") ? 12 : semi;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1915]/55 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DFD2C0] bg-[#FAF6F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#E6DAC8] bg-[#FFFDF9]/95 px-6 py-4 backdrop-blur-xs">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                  raga.kind === 'melakartha'
                    ? 'bg-[#A63A24] text-white'
                    : 'bg-[#1F4E5F] text-white'
                }`}
              >
                {raga.kind === 'melakartha'
                  ? `Melakartha #${raga.melakarthaNumber}`
                  : `Janya of #${raga.melakarthaNumber} ${parentMela?.name ?? ''}`}
              </span>
              <span className="rounded-md bg-[#F2E9DC] px-2 py-0.5 text-[11px] font-semibold text-[#5E4E40]">
                {raga.chakraName} Chakra ({raga.chakraIndex})
              </span>
              {raga.isVivadi && (
                <span className="rounded-md bg-[#EFE7F4] px-2 py-0.5 text-[11px] font-semibold text-[#5E3A7A]">
                  Vivadi
                </span>
              )}
              {raga.isBhashanga && (
                <span className="rounded-md bg-[#F6E9CE] px-2 py-0.5 text-[11px] font-semibold text-[#8A5A10]">
                  Bhashanga
                </span>
              )}
              {raga.isVakra && (
                <span className="rounded-md bg-[#E8EEF5] px-2 py-0.5 text-[11px] font-semibold text-[#2E5278]">
                  Vakra
                </span>
              )}
            </div>

            <h2 className="mt-1.5 text-2xl font-bold text-[#1E1915] sm:text-3xl">
              {raga.name}
            </h2>
            {raga.alternateNames && raga.alternateNames.length > 0 && (
              <p className="text-xs text-[#7A6B5D]">
                Also known as: {raga.alternateNames.join(', ')}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#7A6B5D] transition hover:bg-[#EFE6D8] hover:text-[#1E1915]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {raga.description && (
            <p className="text-sm leading-relaxed text-[#4C3F34]">{raga.description}</p>
          )}

          {/* Scale & Play Preview */}
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FFFDF9] p-4 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7A6B5D]">
                Arohanam &amp; Avarohanam · {raga.scalePattern}
              </span>
              <button
                type="button"
                onClick={handleTogglePlayScale}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isPlaying
                    ? 'bg-[#1F4E5F] text-white'
                    : 'bg-[#FBEAE3] text-[#9B331D] hover:bg-[#F7D7CA]'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Stop Preview
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play Scale
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF6F0] px-3.5 py-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C7B6B]">
                  ↑ Arohanam
                </div>
                <div className="mt-1 font-swara text-sm font-semibold text-[#1E1915]">
                  {raga.arohanam.join('  ')}
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF6F0] px-3.5 py-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C7B6B]">
                  ↓ Avarohanam
                </div>
                <div className="mt-1 font-swara text-sm font-semibold text-[#1E1915]">
                  {raga.avarohanam.join('  ')}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <PianoKeyboard
                selectedPitchClasses={raga.pitchClasses}
                interactive={false}
                compact
                activeSemitone={activeSemitone}
              />
            </div>

            {/* Metadata Pills */}
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {raga.mood && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6F0] px-2.5 py-1 text-[#52463B]">
                  <Sparkles className="h-3.5 w-3.5 text-[#A63A24]" />
                  <strong>Mood:</strong> {raga.mood}
                </span>
              )}
              {raga.hindustaniEquivalent && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6F0] px-2.5 py-1 text-[#52463B]">
                  <strong>Hindustani:</strong> {raga.hindustaniEquivalent}
                </span>
              )}
              {raga.timeOfDay && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6F0] px-2.5 py-1 text-[#52463B]">
                  <Clock className="h-3.5 w-3.5 text-[#1F4E5F]" />
                  {raga.timeOfDay}
                </span>
              )}
            </div>
          </div>

          {/* Parent Link if Janya */}
          {raga.kind === 'janya' && parentMela && (
            <div className="flex items-center justify-between rounded-xl border border-[#DFD2C0] bg-[#FFFDF9] px-4 py-3">
              <div className="text-xs text-[#63564A]">
                Derived from Melakartha{' '}
                <strong className="text-[#1E1915]">
                  #{parentMela.melakarthaNumber} {parentMela.name}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => onSelectRaga(parentMela)}
                className="rounded-lg bg-[#FBEAE3] px-3 py-1.5 text-xs font-semibold text-[#9B331D] transition hover:bg-[#F6D6C9]"
              >
                View Parent Melakartha
              </button>
            </div>
          )}

          {/* Derived Janyas if Melakartha */}
          {raga.kind === 'melakartha' && (
            <section>
              <h3 className="mb-2.5 flex items-center gap-2 text-base font-semibold text-[#1E1915]">
                <GitBranch className="h-4 w-4 text-[#1F4E5F]" />
                Derived Janya Ragas ({derivedJanyas.length})
              </h3>
              {derivedJanyas.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#D8CBB8] bg-[#FFFDF9] p-4 text-xs text-[#7A6B5D]">
                  No Janya ragas cataloged under this Melakartha yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {derivedJanyas.map((janya) => {
                    const jCount = (songsByRaga[janya.id] ?? []).length;
                    return (
                      <button
                        key={janya.id}
                        type="button"
                        onClick={() => onSelectRaga(janya)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DED1BF] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#1E1915] transition hover:border-[#1F4E5F] hover:bg-[#E5F0F4]"
                      >
                        <span>{janya.name}</span>
                        {jCount > 0 && (
                          <span className="rounded-full bg-[#FBEAE3] px-1.5 py-0.5 text-[10px] font-bold text-[#9B331D]">
                            {jCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Tagged Movie Songs */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-2 text-base font-semibold text-[#1E1915]">
              <Music className="h-4 w-4 text-[#A63A24]" />
              Tagged Movie Songs ({songs.length})
            </h3>
            {songs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#D8CBB8] bg-[#FFFDF9] p-4 text-xs text-[#7A6B5D]">
                No movie songs tagged to {raga.name} yet. Switch to the Movie Songs tab to tag
                one!
              </p>
            ) : (
              <div className="space-y-2.5">
                {songs.map((song) => (
                  <div
                    key={song.id}
                    className="space-y-2.5 rounded-xl border border-[#E5D9C8] bg-[#FFFDF9] px-4 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#1E1915]">{song.title}</span>
                        <span className="rounded bg-[#F5EEE3] px-1.5 py-0.5 text-[10px] font-bold text-[#6E5C4B]">
                          {song.language}
                        </span>
                      </div>
                      <div className="text-xs text-[#6E6052]">
                        {song.movie}
                        {song.year ? ` (${song.year})` : ''} · {song.composer}
                        {song.singers ? ` · ${song.singers}` : ''}
                      </div>
                    </div>

                    <InlineSongPlayer
                      song={song}
                      compact
                      isPlaying={playingSongId === song.id}
                      onTogglePlay={() =>
                        setPlayingSongId((prev) => (prev === song.id ? null : song.id))
                      }
                      onSaveYoutubeUrl={(url) =>
                        onUpdateSongOverride(song.id, {
                          ...overrides[song.id],
                          youtubeUrl: url,
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
