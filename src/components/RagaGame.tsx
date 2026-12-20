import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Ear,
  Eye,
  EyeOff,
  Film,
  Flame,
  GitBranch,
  HelpCircle,
  Piano,
  Play,
  RotateCcw,
  Square,
  XCircle,
} from 'lucide-react';
import type { MovieSong, Raga } from '../types/raga';
import { ALL_RAGAS, JANYA_RAGAS, MELAKARTHA_BY_NUMBER, RAGA_BY_ID } from '../data/ragas';
import { COMPOSITIONS_BY_RAGA } from '../data/compositions';
import type { CarnaticComposition } from '../types/raga';
import { SWARA_BY_ID } from '../utils/musicTheory';
import { playScalePreview, playSwaraTone } from '../utils/audio';
import { PianoKeyboard } from './PianoKeyboard';
import { InlineSongPlayer } from './InlineSongPlayer';

interface RagaGameProps {
  songs: MovieSong[];
  onSelectRaga: (raga: Raga) => void;
}

type GameMode = 'song' | 'carnatic' | 'ear' | 'builder' | 'parent';
type Difficulty = 'popular' | 'all';

const POPULAR_RAGA_IDS = new Set([
  'mohanam',
  'hamsadhwani',
  'hindolam',
  'abheri',
  'shuddha-dhanyasi',
  'madhyamavati',
  'shivaranjani',
  'kapi',
  'reetigowla',
  'mechakalyani',
  'dheerasankarabharanam',
  'mayamalavagowla',
  'keeravani',
  'kharaharapriya',
  'harikambhoji',
  'charukesi',
  'shanmukhapriya',
  'simhendramadhyamam',
  'amritavarshini',
  'hamsanadam',
  'bhairavi',
  'kambhoji',
  'vasantha',
  'sindhubhairavi',
]);

const SWARA_SEMITONE_MAP: Record<string, number> = Object.fromEntries(
  Object.entries(SWARA_BY_ID).map(([k, v]) => [k, v.semitone])
);

const BEST_STREAK_KEY = 'swarasangam_best_streak_v1';

function loadBestStreak(): number {
  try {
    const val = Number(localStorage.getItem(BEST_STREAK_KEY));
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function saveBestStreak(val: number): void {
  try {
    localStorage.setItem(BEST_STREAK_KEY, String(val));
  } catch {
    // ignore
  }
}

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

interface QuestionState {
  target: Raga;
  options: Raga[]; // 4 options for song, carnatic, ear & parent modes
  parentTarget?: Raga;
  song?: MovieSong;
  composition?: CarnaticComposition;
}

function generateQuestion(
  mode: GameMode,
  difficulty: Difficulty,
  songs: MovieSong[]
): QuestionState {
  const pool =
    difficulty === 'popular'
      ? ALL_RAGAS.filter((r) => POPULAR_RAGA_IDS.has(r.id))
      : ALL_RAGAS;

  if (mode === 'song') {
    const playableSongs = songs.filter(
      (s) =>
        (Boolean(s.youtubeVideoId) || Boolean(s.spotifyTrackId)) &&
        s.ragaIds.some((id) => Boolean(RAGA_BY_ID[id]))
    );
    const candidatePool = playableSongs.length > 0 ? playableSongs : songs;
    const song = pickRandom(candidatePool);
    const target = RAGA_BY_ID[song.ragaIds[0]] ?? pool[0];
    const distractors = shuffle(
      pool.filter((r) => !song.ragaIds.includes(r.id))
    ).slice(0, 3);
    return {
      target,
      song,
      options: shuffle([target, ...distractors]),
    };
  }

  if (mode === 'carnatic') {
    const ragaIdsWithComps = Object.keys(COMPOSITIONS_BY_RAGA).filter(
      (id) => Boolean(RAGA_BY_ID[id]) && COMPOSITIONS_BY_RAGA[id].length > 0
    );
    const filteredIds =
      difficulty === 'popular'
        ? ragaIdsWithComps.filter((id) => POPULAR_RAGA_IDS.has(id))
        : ragaIdsWithComps;
    const chosenId = pickRandom(
      filteredIds.length > 0 ? filteredIds : ragaIdsWithComps
    );
    const target = RAGA_BY_ID[chosenId];
    const composition = pickRandom(COMPOSITIONS_BY_RAGA[chosenId]);
    const distractors = shuffle(pool.filter((r) => r.id !== target.id)).slice(0, 3);
    return {
      target,
      composition,
      options: shuffle([target, ...distractors]),
    };
  }

  if (mode === 'parent') {
    const janyaPool =
      difficulty === 'popular'
        ? JANYA_RAGAS.filter((r) => POPULAR_RAGA_IDS.has(r.id))
        : JANYA_RAGAS;
    const target = pickRandom(janyaPool);
    const parentTarget = MELAKARTHA_BY_NUMBER[target.melakarthaNumber];
    const otherMelas = shuffle(
      ALL_RAGAS.filter(
        (r) => r.kind === 'melakartha' && r.melakarthaNumber !== target.melakarthaNumber
      )
    ).slice(0, 3);
    return {
      target,
      parentTarget,
      options: shuffle([parentTarget, ...otherMelas]),
    };
  }

  const target = pickRandom(pool);
  const distractors = shuffle(pool.filter((r) => r.id !== target.id)).slice(0, 3);
  return {
    target,
    options: shuffle([target, ...distractors]),
  };
}

export const RagaGame: React.FC<RagaGameProps> = ({ songs, onSelectRaga }) => {
  const [mode, setMode] = useState<GameMode>('song');
  const [difficulty, setDifficulty] = useState<Difficulty>('popular');
  const [question, setQuestion] = useState<QuestionState>(() =>
    generateQuestion('song', 'popular', songs)
  );

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [builderPitches, setBuilderPitches] = useState<number[]>([0]);
  const [builderSubmitted, setBuilderSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [songPlayerOpen, setSongPlayerOpen] = useState(true);
  const [blindSongMode, setBlindSongMode] = useState(false);

  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState<number>(() => loadBestStreak());

  const [isPlaying, setIsPlaying] = useState(false);
  const stopPlaybackRef = useRef<(() => void) | null>(null);

  const stopAudio = () => {
    stopPlaybackRef.current?.();
    setIsPlaying(false);
  };

  const loadNextQuestion = (nextMode = mode, nextDiff = difficulty) => {
    stopAudio();
    setQuestion(generateQuestion(nextMode, nextDiff, songs));
    setSelectedOptionId(null);
    setBuilderPitches([0]);
    setBuilderSubmitted(false);
    setShowHint(false);
    setSongPlayerOpen(true);
  };

  const handleModeChange = (nextMode: GameMode) => {
    setMode(nextMode);
    loadNextQuestion(nextMode, difficulty);
  };

  const handleDifficultyChange = (nextDiff: Difficulty) => {
    setDifficulty(nextDiff);
    loadNextQuestion(mode, nextDiff);
  };

  const recordOutcome = (correct: boolean) => {
    setAttempts((a) => a + 1);
    if (correct) {
      setScore((s) => s + 1);
      setStreak((prev) => {
        const next = prev + 1;
        if (next > bestStreak) {
          setBestStreak(next);
          saveBestStreak(next);
        }
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handlePlayTargetScale = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    setIsPlaying(true);
    const tokens = [...question.target.arohanam, ...question.target.avarohanam];
    stopPlaybackRef.current = playScalePreview(
      tokens,
      SWARA_SEMITONE_MAP,
      60,
      270,
      (idx) => {
        if (idx === null) setIsPlaying(false);
      }
    );
  };

  const handlePickOption = (option: Raga) => {
    if (selectedOptionId !== null) return;
    setSelectedOptionId(option.id);
    const correctId =
      mode === 'parent' ? question.parentTarget?.id : question.target.id;
    recordOutcome(option.id === correctId);
  };

  const handleToggleBuilderPitch = (semi: number) => {
    if (builderSubmitted) return;
    void playSwaraTone(semi, 60);
    setBuilderPitches((prev) => {
      if (semi === 0) return prev; // Keep Sa anchored
      return prev.includes(semi)
        ? prev.filter((p) => p !== semi)
        : [...prev, semi].sort((a, b) => a - b);
    });
  };

  const handleCheckBuilder = () => {
    if (builderSubmitted) return;
    setBuilderSubmitted(true);
    const targetSet = new Set(question.target.pitchClasses);
    const userSet = new Set(builderPitches);
    const isExact =
      targetSet.size === userSet.size &&
      Array.from(targetSet).every((p) => userSet.has(p));
    recordOutcome(isExact);
  };

  const isAnswered =
    mode === 'builder' ? builderSubmitted : selectedOptionId !== null;

  const isCorrect = useMemo(() => {
    if (!isAnswered) return false;
    if (mode === 'builder') {
      const targetSet = new Set(question.target.pitchClasses);
      const userSet = new Set(builderPitches);
      return (
        targetSet.size === userSet.size &&
        Array.from(targetSet).every((p) => userSet.has(p))
      );
    }
    const correctId =
      mode === 'parent' ? question.parentTarget?.id : question.target.id;
    return selectedOptionId === correctId;
  }, [isAnswered, mode, question, builderPitches, selectedOptionId]);

  return (
    <div className="space-y-6">
      {/* Top Scoreboard & Mode Selector */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900 sm:text-3xl">
              Raga Practice Game
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Play a movie song and guess its raga, train your ear on scales, or build scales
              on the keyboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-800">
              <Award className="h-3.5 w-3.5 text-[#B44329]" />
              Score: {score}/{attempts}
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-800">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Streak: {streak} (Best: {bestStreak})
            </div>
          </div>
        </div>

        {/* Mode & Difficulty Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-zinc-100 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => handleModeChange('song')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'song'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Movie Songs
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('carnatic')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'carnatic'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Carnatic Kritis
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('ear')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'ear'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Ear className="h-3.5 w-3.5" />
              Keyboard Scale
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('builder')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'builder'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Piano className="h-3.5 w-3.5" />
              Build the Scale
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('parent')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'parent'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              Parent Melakartha
            </button>
          </div>

          {mode !== 'song' && (
            <div className="inline-flex rounded-xl bg-zinc-100 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => handleDifficultyChange('popular')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  difficulty === 'popular'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Popular Ragas
              </button>
              <button
                type="button"
                onClick={() => handleDifficultyChange('all')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  difficulty === 'all'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                All 130+ Ragas
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Active Challenge Card */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8">
        {mode === 'song' && question.song && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Movie Song Challenge
                </span>
                <h3 className="mt-1 text-xl font-semibold text-zinc-900">
                  {blindSongMode && !isAnswered
                    ? 'Listen to the song and guess its Raga'
                    : `${question.song.title} (${question.song.movie})`}
                </h3>
                {(!blindSongMode || isAnswered) && (
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {question.song.language}
                    {question.song.year ? ` · ${question.song.year}` : ''} ·{' '}
                    {question.song.composer}
                    {question.song.singers ? ` · ${question.song.singers}` : ''}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlindSongMode((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  {blindSongMode ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Show Title
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Hide Title
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {showHint ? 'Hide Hint' : 'Hint'}
                </button>
              </div>
            </div>

            {showHint && (
              <div className="rounded-xl bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                <span className="font-semibold text-zinc-800">Scale Swaras:</span>{' '}
                <span className="font-swara">{question.target.swaras.join('  ')}</span>
                {question.target.mood && (
                  <span className="ml-3 text-zinc-500">· Mood: {question.target.mood}</span>
                )}
              </div>
            )}

            {/* Inline Playable Movie Song */}
            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4">
              <InlineSongPlayer
                song={question.song}
                compact
                isPlaying={songPlayerOpen}
                onTogglePlay={() => setSongPlayerOpen((v) => !v)}
              />
            </div>

            {/* 4 Raga Choices */}
            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isRightOption = opt.id === question.target.id;
                let style =
                  'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50';
                if (isAnswered) {
                  if (isRightOption) {
                    style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    style = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    style = 'border-zinc-100 bg-zinc-50/50 text-zinc-400';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handlePickOption(opt)}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${style}`}
                  >
                    <div>
                      <div className="text-base font-semibold">{opt.name}</div>
                      <div className="mt-0.5 text-xs opacity-75">
                        {opt.kind === 'melakartha'
                          ? `Melakartha #${opt.melakarthaNumber}`
                          : `Janya · ${opt.scalePattern}`}
                      </div>
                    </div>
                    {isAnswered && isRightOption && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isAnswered && isSelected && !isRightOption && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'carnatic' && question.composition && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Carnatic Composition Challenge
                </span>
                <h3 className="mt-1 text-xl font-semibold text-zinc-900">
                  Which Raga is &ldquo;{question.composition.title}&rdquo; set in?
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {question.composition.composer}
                  {question.composition.tala ? ` · ${question.composition.tala} Tala` : ''}
                  {question.composition.type ? ` · ${question.composition.type}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayTargetScale}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                    isPlaying
                      ? 'bg-zinc-900 text-white'
                      : 'bg-[#B44329] text-white hover:bg-[#993721]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Stop Scale
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Hear Scale
                    </>
                  )}
                </button>
                <a
                  href={`https://open.spotify.com/search/${encodeURIComponent(
                    `${question.composition.title} ${question.composition.composer}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  Play on Spotify ↗
                </a>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {showHint ? 'Hide Hint' : 'Hint'}
                </button>
              </div>
            </div>

            {showHint && (
              <div className="rounded-xl bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                <span className="font-semibold text-zinc-800">Scale Swaras:</span>{' '}
                <span className="font-swara">{question.target.swaras.join('  ')}</span>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isRightOption = opt.id === question.target.id;
                let style =
                  'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50';
                if (isAnswered) {
                  if (isRightOption) {
                    style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    style = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    style = 'border-zinc-100 bg-zinc-50/50 text-zinc-400';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handlePickOption(opt)}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${style}`}
                  >
                    <div>
                      <div className="text-base font-semibold">{opt.name}</div>
                      <div className="mt-0.5 text-xs opacity-75">
                        {opt.kind === 'melakartha'
                          ? `Melakartha #${opt.melakarthaNumber}`
                          : `Janya · ${opt.scalePattern}`}
                      </div>
                    </div>
                    {isAnswered && isRightOption && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isAnswered && isSelected && !isRightOption && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'ear' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Ear Training Challenge
                </span>
                <h3 className="mt-1 text-xl font-semibold text-zinc-900">
                  Listen to the scale and identify the Raga
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayTargetScale}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    isPlaying
                      ? 'bg-zinc-900 text-white'
                      : 'bg-[#B44329] text-white hover:bg-[#993721]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="h-4 w-4 fill-current" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      Play Raga Scale
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  <HelpCircle className="h-4 w-4" />
                  {showHint ? 'Hide Hint' : 'Hint'}
                </button>
              </div>
            </div>

            {showHint && (
              <div className="rounded-xl bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                <span className="font-semibold text-zinc-800">Swaras:</span>{' '}
                <span className="font-swara">{question.target.swaras.join('  ')}</span>
                {question.target.mood && (
                  <span className="ml-3 text-zinc-500">· Mood: {question.target.mood}</span>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isRightOption = opt.id === question.target.id;
                let style =
                  'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50';
                if (isAnswered) {
                  if (isRightOption) {
                    style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    style = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    style = 'border-zinc-100 bg-zinc-50/50 text-zinc-400';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handlePickOption(opt)}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${style}`}
                  >
                    <div>
                      <div className="text-base font-semibold">{opt.name}</div>
                      <div className="mt-0.5 text-xs opacity-75">
                        {opt.kind === 'melakartha'
                          ? `Melakartha #${opt.melakarthaNumber}`
                          : `Janya · ${opt.scalePattern}`}
                      </div>
                    </div>
                    {isAnswered && isRightOption && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isAnswered && isSelected && !isRightOption && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'builder' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Scale Builder Challenge
                </span>
                <h3 className="mt-1 text-xl font-semibold text-zinc-900">
                  Tap the notes of{' '}
                  <span className="text-[#B44329]">{question.target.name}</span>
                  {question.target.kind === 'melakartha' && (
                    <span className="ml-1.5 text-sm font-normal text-zinc-500">
                      (#{question.target.melakarthaNumber})
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-xs text-zinc-500">
                  Shadjam (S) is already anchored. Tap the remaining notes on the keyboard,
                  then check your answer.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                <HelpCircle className="h-4 w-4" />
                {showHint ? 'Hide Hint' : 'Hint'}
              </button>
            </div>

            {showHint && (
              <div className="rounded-xl bg-zinc-50 px-4 py-2.5 text-xs text-zinc-600">
                This raga has <strong>{question.target.pitchClasses.length}</strong> unique
                notes ({question.target.scalePattern}).
              </div>
            )}

            <PianoKeyboard
              selectedPitchClasses={builderPitches}
              interactive={!builderSubmitted}
              onTogglePitchClass={handleToggleBuilderPitch}
            />

            {!builderSubmitted && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setBuilderPitches([0])}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear Notes
                </button>
                <button
                  type="button"
                  onClick={handleCheckBuilder}
                  className="rounded-xl bg-zinc-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
                >
                  Check Scale
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'parent' && question.parentTarget && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Janya → Melakartha Challenge
                </span>
                <h3 className="mt-1 text-xl font-semibold text-zinc-900">
                  Which Melakartha is the parent of{' '}
                  <span className="text-[#B44329]">{question.target.name}</span>?
                </h3>
                <div className="mt-2 inline-flex flex-wrap gap-3 rounded-xl bg-zinc-50 px-3.5 py-2 font-swara text-xs text-zinc-700">
                  <span>↑ {question.target.arohanam.join(' ')}</span>
                  <span>↓ {question.target.avarohanam.join(' ')}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlayTargetScale}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition ${
                  isPlaying
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Hear Scale
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isRightOption = opt.id === question.parentTarget?.id;
                let style =
                  'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50';
                if (isAnswered) {
                  if (isRightOption) {
                    style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    style = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    style = 'border-zinc-100 bg-zinc-50/50 text-zinc-400';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handlePickOption(opt)}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${style}`}
                  >
                    <div>
                      <div className="text-base font-semibold">
                        #{opt.melakarthaNumber} {opt.name}
                      </div>
                      <div className="mt-0.5 font-swara text-xs opacity-75">
                        {opt.swaras.join(' ')}
                      </div>
                    </div>
                    {isAnswered && isRightOption && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isAnswered && isSelected && !isRightOption && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Answer Feedback & Next Button */}
        {isAnswered && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="space-y-1 text-xs">
              <div
                className={`text-sm font-semibold ${
                  isCorrect ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {isCorrect
                  ? 'Correct! Well done.'
                  : `Not quite — the answer is ${
                      mode === 'parent'
                        ? `#${question.parentTarget?.melakarthaNumber} ${question.parentTarget?.name}`
                        : question.target.name
                    }.`}
              </div>
              <div className="font-swara text-zinc-600">
                ↑ {question.target.arohanam.join(' ')} &nbsp;·&nbsp; ↓{' '}
                {question.target.avarohanam.join(' ')}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectRaga(question.target)}
                className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
              >
                Explore {question.target.name}
              </button>
              <button
                type="button"
                onClick={() => loadNextQuestion()}
                className="rounded-xl bg-[#B44329] px-4 py-2 text-xs font-semibold text-white hover:bg-[#993721]"
              >
                Next {mode === 'song' ? 'Song' : 'Question'} →
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
