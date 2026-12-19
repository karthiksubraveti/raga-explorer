import React, { useState } from 'react';
import { Link2, Play, Square } from 'lucide-react';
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
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            isPlaying
              ? 'bg-[#1F4E5F] text-white shadow-xs'
              : 'bg-[#A63A24] text-white shadow-xs hover:bg-[#8E2E1B]'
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
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#7A6B5D] transition hover:bg-[#FAF6F0] hover:text-[#1E1915]"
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
              className="flex-1 rounded-lg border border-[#DCD0BE] bg-white px-2.5 py-1.5 text-xs focus:border-[#A63A24] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#1F4E5F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173B48]"
            >
              Save &amp; Play
            </button>
          </div>
          {errorMsg && <p className="text-[11px] text-[#A63A24]">{errorMsg}</p>}
        </form>
      )}

      {isPlaying && (
        <div className="mt-3 overflow-hidden rounded-xl border border-[#DFD2C0] bg-[#1E1915]">
          {song.youtubeVideoId ? (
            <div className={compact ? 'aspect-video max-h-56 w-full' : 'aspect-video w-full'}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${song.youtubeVideoId}?autoplay=1&rel=0`}
                title={`${song.title} (${song.movie})`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="bg-[#FAF6F0] p-3.5 text-xs text-[#5E5146]">
              <p className="font-medium text-[#1E1915]">
                No video ID is attached to &ldquo;{song.title}&rdquo; yet.
              </p>
              <p className="mt-1">
                Paste a YouTube video URL or 11-character ID below to play it inline here:
              </p>
              {onSaveYoutubeUrl && (
                <form onSubmit={handleSave} className="mt-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="flex-1 rounded-lg border border-[#DCD0BE] bg-white px-2.5 py-1.5 text-xs focus:border-[#A63A24] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#A63A24] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8E2E1B]"
                    >
                      Play Now
                    </button>
                  </div>
                  {errorMsg && <p className="text-[11px] text-[#A63A24]">{errorMsg}</p>}
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
