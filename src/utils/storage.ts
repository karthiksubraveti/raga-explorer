import type { MovieSong } from '../types/raga';
import { CURATED_SONGS } from '../data/songs';
import { extractYouTubeVideoId } from './musicTheory';

const USER_SONGS_KEY = 'swarasangam_user_songs_v1';
const SONG_OVERRIDES_KEY = 'swarasangam_song_overrides_v1';

export interface SongOverride {
  youtubeUrl?: string;
  ragaIds?: string[];
  notes?: string;
}

export function loadUserSongs(): MovieSong[] {
  try {
    const raw = localStorage.getItem(USER_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MovieSong[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((s) => ({
      ...s,
      youtubeVideoId: extractYouTubeVideoId(s.youtubeUrl),
      isUserAdded: true,
    }));
  } catch {
    return [];
  }
}

export function saveUserSongs(songs: MovieSong[]): void {
  try {
    localStorage.setItem(USER_SONGS_KEY, JSON.stringify(songs));
  } catch {
    // ignore quota errors
  }
}

export function loadSongOverrides(): Record<string, SongOverride> {
  try {
    const raw = localStorage.getItem(SONG_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SongOverride>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSongOverrides(overrides: Record<string, SongOverride>): void {
  try {
    localStorage.setItem(SONG_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // ignore
  }
}

export function mergeAllSongs(
  userSongs: MovieSong[],
  overrides: Record<string, SongOverride>
): MovieSong[] {
  const patchedCurated = CURATED_SONGS.map((song) => {
    const ov = overrides[song.id];
    if (!ov) return song;
    const youtubeUrl = ov.youtubeUrl ?? song.youtubeUrl;
    return {
      ...song,
      youtubeUrl,
      youtubeVideoId: extractYouTubeVideoId(youtubeUrl),
      ragaIds: ov.ragaIds && ov.ragaIds.length > 0 ? ov.ragaIds : song.ragaIds,
      notes: ov.notes ?? song.notes,
    };
  });
  return [...userSongs, ...patchedCurated];
}

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  userSongs: MovieSong[];
  overrides: Record<string, SongOverride>;
}

export function buildExportPayload(
  userSongs: MovieSong[],
  overrides: Record<string, SongOverride>
): ExportPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    userSongs,
    overrides,
  };
}
