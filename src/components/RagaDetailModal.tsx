import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  ExternalLink,
  GitBranch,
  Music,
  Play,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type { MovieSong, Raga } from '../types/raga';
import { JANYAS_BY_MELAKARTHA, MELAKARTHA_BY_NUMBER } from '../data/ragas';
import { COMPOSITIONS_BY_RAGA } from '../data/compositions';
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
  const compositions = COMPOSITIONS_BY_RAGA[raga.id] ?? [];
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200 bg-[#FAFAFB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-200/80 bg-white/95 px-6 py-4 backdrop-blur-xs">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-zinc-500">
              <span className="rounded-md bg-zinc-900 px-2 py-0.5 font-semibold text-white">
                {raga.kind === 'melakartha'
                  ? `Melakartha #${raga.melakarthaNumber}`
                  : `Janya of #${raga.melakarthaNumber} ${parentMela?.name ?? ''}`}
              </span>
              <span>· {raga.chakraName} Chakra ({raga.chakraIndex})</span>
              {raga.isVivadi && <span>· Vivadi</span>}
              {raga.isBhashanga && <span>· Bhashanga</span>}
              {raga.isVakra && <span>· Vakra</span>}
            </div>

            <h2 className="mt-1.5 text-2xl font-bold text-zinc-900 sm:text-3xl">
              {raga.name}
            </h2>
            {raga.alternateNames && raga.alternateNames.length > 0 && (
              <p className="text-xs text-zinc-500">
                Also known as: {raga.alternateNames.join(', ')}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {raga.description && (
            <p className="text-sm leading-relaxed text-zinc-600">{raga.description}</p>
          )}

          {/* Scale & Play Preview */}
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Arohanam &amp; Avarohanam · {raga.scalePattern}
              </span>
              <button
                type="button"
                onClick={handleTogglePlayScale}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isPlaying
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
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
              <div className="rounded-xl bg-zinc-50 px-3.5 py-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  ↑ Arohanam
                </div>
                <div className="mt-1 font-swara text-sm font-semibold text-zinc-900">
                  {raga.arohanam.join('  ')}
                </div>
              </div>
              <div className="rounded-xl bg-zinc-50 px-3.5 py-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  ↓ Avarohanam
                </div>
                <div className="mt-1 font-swara text-sm font-semibold text-zinc-900">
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
                <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-50 px-2.5 py-1 text-zinc-600">
                  <Sparkles className="h-3.5 w-3.5 text-[#B44329]" />
                  <strong>Mood:</strong> {raga.mood}
                </span>
              )}
              {raga.hindustaniEquivalent && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-50 px-2.5 py-1 text-zinc-600">
                  <strong>Hindustani:</strong> {raga.hindustaniEquivalent}
                </span>
              )}
              {raga.timeOfDay && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-50 px-2.5 py-1 text-zinc-600">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {raga.timeOfDay}
                </span>
              )}
            </div>
          </div>

          {/* Parent Link if Janya */}
          {raga.kind === 'janya' && parentMela && (
            <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-white px-4 py-3">
              <div className="text-xs text-zinc-500">
                Derived from Melakartha{' '}
                <strong className="text-zinc-900">
                  #{parentMela.melakarthaNumber} {parentMela.name}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => onSelectRaga(parentMela)}
                className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-200"
              >
                View Parent Melakartha
              </button>
            </div>
          )}

          {/* Derived Janyas if Melakartha */}
          {raga.kind === 'melakartha' && (
            <section>
              <h3 className="mb-2.5 flex items-center gap-2 text-base font-semibold text-zinc-900">
                <GitBranch className="h-4 w-4 text-zinc-500" />
                Derived Janya Ragas ({derivedJanyas.length})
              </h3>
              {derivedJanyas.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-200 bg-white p-4 text-xs text-zinc-500">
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
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50"
                      >
                        <span>{janya.name}</span>
                        {jCount > 0 && (
                          <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#B44329]">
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

          {/* Popular Carnatic Compositions */}
          {compositions.length > 0 && (
            <section>
              <h3 className="mb-2.5 flex items-center gap-2 text-base font-semibold text-zinc-900">
                <Sparkles className="h-4 w-4 text-[#B44329]" />
                Popular Carnatic Compositions ({compositions.length})
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {compositions.map((comp) => (
                  <div
                    key={`${comp.title}-${comp.composer}`}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-zinc-200/80 bg-white px-3.5 py-2.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-900">
                          {comp.title}
                        </span>
                        {comp.type && (
                          <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                            {comp.type}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500">
                        {comp.composer}
                        {comp.tala ? ` · ${comp.tala} Tala` : ''}
                      </div>
                    </div>

                    <div className="flex items-center justify-end border-t border-zinc-100 pt-2">
                      <a
                        href={`https://open.spotify.com/search/${encodeURIComponent(
                          `${comp.title} ${comp.composer}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        Play on Spotify
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tagged Movie Songs */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-2 text-base font-semibold text-zinc-900">
              <Music className="h-4 w-4 text-[#B44329]" />
              Tagged Movie Songs ({songs.length})
            </h3>
            {songs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-200 bg-white p-4 text-xs text-zinc-500">
                No movie songs tagged to {raga.name} yet. Switch to the Movie Songs tab to tag
                one!
              </p>
            ) : (
              <div className="space-y-2.5">
                {songs.map((song) => (
                  <div
                    key={song.id}
                    className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-white px-4 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-zinc-900">{song.title}</span>
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                          {song.language}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-500">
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
                      onSaveSourceUrl={(update) =>
                        onUpdateSongOverride(song.id, {
                          ...overrides[song.id],
                          ...update,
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
