import React, { useState } from 'react';
import { ExternalLink, Link2, Play, Square } from 'lucide-react';
import type { MovieSong } from '../types/raga';
import { extractSpotifyTrackId, extractYouTubeVideoId } from '../utils/musicTheory';

interface InlineSongPlayerProps {
  song: MovieSong;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSaveSourceUrl?: (update: { youtubeUrl?: string; spotifyUrl?: string }) => void;
  compact?: boolean;
}

export const InlineSongPlayer: React.FC<InlineSongPlayerProps> = ({
  song,
  isPlaying,
  onTogglePlay,
  onSaveSourceUrl,
  compact = false,
}) => {
  const hasSpotify = Boolean(song.spotifyTrackId);
  const hasYouTube = Boolean(song.youtubeVideoId);

  const [provider, setProvider] = useState<'spotify' | 'youtube'>(
    hasSpotify ? 'spotify' : 'youtube'
  );
  const [urlInput, setUrlInput] = useState('');
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeProvider =
    provider === 'spotify' && hasSpotify
      ? 'spotify'
      : hasYouTube
        ? 'youtube'
        : hasSpotify
          ? 'spotify'
          : null;

  const originParam =
    typeof window !== 'undefined' && window.location.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const spotifyId = extractSpotifyTrackId(urlInput);
    if (spotifyId) {
      setErrorMsg(null);
      onSaveSourceUrl?.({ spotifyUrl: `https://open.spotify.com/track/${spotifyId}` });
      setProvider('spotify');
      setIsEditingUrl(false);
      setUrlInput('');
      if (!isPlaying) onTogglePlay();
      return;
    }

    const ytId = extractYouTubeVideoId(urlInput);
    if (ytId) {
      setErrorMsg(null);
      onSaveSourceUrl?.({ youtubeUrl: `https://www.youtube.com/watch?v=${ytId}` });
      setProvider('youtube');
      setIsEditingUrl(false);
      setUrlInput('');
      if (!isPlaying) onTogglePlay();
      return;
    }

    setErrorMsg('Paste a valid Spotify track URL or YouTube URL / 11-char video ID.');
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
              isPlaying
                ? 'bg-zinc-900 text-white'
                : 'bg-[#B44329] text-white hover:bg-[#993721]'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                Close Player
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Play Song
              </>
            )}
          </button>

          {song.spotifyUrl && !hasSpotify && (
            <a
              href={song.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
            >
              Spotify
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {hasSpotify && hasYouTube && (
            <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setProvider('spotify')}
                className={`rounded-md px-2 py-1 transition ${
                  activeProvider === 'spotify'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Spotify
              </button>
              <button
                type="button"
                onClick={() => setProvider('youtube')}
                className={`rounded-md px-2 py-1 transition ${
                  activeProvider === 'youtube'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                YouTube
              </button>
            </div>
          )}
        </div>

        {onSaveSourceUrl && (
          <button
            type="button"
            onClick={() => {
              setIsEditingUrl((v) => !v);
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            <Link2 className="h-3 w-3" />
            {hasSpotify || hasYouTube ? 'Add / Change Source' : 'Add Spotify / YouTube'}
          </button>
        )}
      </div>

      {isEditingUrl && onSaveSourceUrl && (
        <form onSubmit={handleSave} className="mt-2.5 space-y-1.5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste Spotify track URL or YouTube URL..."
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-zinc-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              Save &amp; Play
            </button>
          </div>
          {errorMsg && <p className="text-[11px] text-[#B44329]">{errorMsg}</p>}
        </form>
      )}

      {isPlaying && (
        <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950">
          {activeProvider === 'spotify' && song.spotifyTrackId ? (
            <iframe
              src={`https://open.spotify.com/embed/track/${song.spotifyTrackId}?utm_source=generator`}
              title={`${song.title} on Spotify`}
              width="100%"
              height="152"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="block w-full border-0 bg-zinc-900"
            />
          ) : activeProvider === 'youtube' && song.youtubeVideoId ? (
            <>
              <div className={compact ? 'aspect-video max-h-56 w-full' : 'aspect-video w-full'}>
                <iframe
                  src={`https://www.youtube.com/embed/${song.youtubeVideoId}?playsinline=1&rel=0&enablejsapi=1${originParam}`}
                  title={`${song.title} (${song.movie})`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-full w-full border-0"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-zinc-900 px-3 py-2 text-[11px] text-zinc-400">
                <span>Prefer Spotify or YouTube app?</span>
                <div className="flex items-center gap-3">
                  {song.spotifyUrl && (
                    <a
                      href={song.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:underline"
                    >
                      Spotify
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={`https://www.youtube.com/watch?v=${song.youtubeVideoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-white hover:underline"
                  >
                    YouTube App
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-zinc-50 p-3.5 text-xs text-zinc-600">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-zinc-900">
                  Paste a Spotify track or YouTube link to play inline:
                </p>
                <div className="flex items-center gap-3">
                  {song.spotifyUrl && (
                    <a
                      href={song.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                    >
                      Find on Spotify
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={song.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#B44329] hover:underline"
                  >
                    Find on YouTube
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              {onSaveSourceUrl && (
                <form onSubmit={handleSave} className="mt-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://open.spotify.com/track/... or https://www.youtube.com/watch?v=..."
                      className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-zinc-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#B44329] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#993721]"
                    >
                      Play Now
                    </button>
                  </div>
                  {errorMsg && <p className="text-[11px] text-[#B44329]">{errorMsg}</p>}
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
