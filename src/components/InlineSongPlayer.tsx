import React, { useState } from 'react';
import { ExternalLink, Link2, Play, Square } from 'lucide-react';
import type { MovieSong } from '../types/raga';
import { extractYouTubeVideoId } from '../utils/musicTheory';

interface InlineSongPlayerProps {
  song: MovieSong;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSaveYoutubeUrl?: (youtubeUrl: string) => void;
  compact?: boolean;
}

export const InlineSongPlayer: React.FC<InlineSongPlayerProps> = ({
  song,
  isPlaying,
  onTogglePlay,
  onSaveYoutubeUrl,
  compact = false,
}) => {
  const [urlInput, setUrlInput] = useState(song.youtubeVideoId ? song.youtubeUrl : '');
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasVideo = Boolean(song.youtubeVideoId);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeVideoId(urlInput);
    if (!id) {
      setErrorMsg('Paste a valid YouTube video URL or 11-character video ID.');
      return;
    }
    setErrorMsg(null);
    const normalizedUrl = `https://www.youtube.com/watch?v=${id}`;
    onSaveYoutubeUrl?.(normalizedUrl);
    setIsEditingUrl(false);
    if (!isPlaying) {
      onTogglePlay();
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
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

        {onSaveYoutubeUrl && (
          <button
            type="button"
            onClick={() => {
              setIsEditingUrl((v) => !v);
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            <Link2 className="h-3 w-3" />
            {hasVideo ? 'Change Source' : 'Add Video URL'}
          </button>
        )}
      </div>

      {isEditingUrl && onSaveYoutubeUrl && (
        <form onSubmit={handleSave} className="mt-2.5 space-y-1.5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste YouTube URL or video ID (e.g. lQIHK-rTsOU)..."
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
          {song.youtubeVideoId ? (
            <>
              <div className={compact ? 'aspect-video max-h-56 w-full' : 'aspect-video w-full'}>
                <iframe
                  src={`https://www.youtube.com/embed/${song.youtubeVideoId}?playsinline=1&rel=0`}
                  title={`${song.title} (${song.movie})`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-full w-full border-0"
                />
              </div>
              <div className="flex items-center justify-between bg-zinc-900 px-3 py-2 text-[11px] text-zinc-400">
                <span>Embed blocked on mobile?</span>
                <a
                  href={`https://www.youtube.com/watch?v=${song.youtubeVideoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-white hover:underline"
                >
                  Open in YouTube App
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </>
          ) : (
            <div className="bg-zinc-50 p-3.5 text-xs text-zinc-600">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-zinc-900">
                  Paste a YouTube link for &ldquo;{song.title}&rdquo; to play inline:
                </p>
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
              {onSaveYoutubeUrl && (
                <form onSubmit={handleSave} className="mt-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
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
