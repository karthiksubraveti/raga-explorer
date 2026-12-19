import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Film,
  Link2,
  Plus,
  Search,
  Trash2,
  Upload,
  Youtube,
  X,
} from 'lucide-react';
import type { MovieSong, Raga, SongLanguage } from '../types/raga';
import { ALL_RAGAS, RAGA_BY_ID } from '../data/ragas';
import { extractYouTubeVideoId } from '../utils/musicTheory';
import { buildExportPayload, type SongOverride } from '../utils/storage';

interface SongCatalogProps {
  songs: MovieSong[];
  userSongs: MovieSong[];
  overrides: Record<string, SongOverride>;
  onAddSong: (song: MovieSong) => void;
  onDeleteUserSong: (id: string) => void;
  onUpdateSongOverride: (songId: string, override: SongOverride) => void;
  onImportData: (userSongs: MovieSong[], overrides: Record<string, SongOverride>) => void;
  onSelectRaga: (raga: Raga) => void;
}

const LANGUAGES: ('All' | SongLanguage)[] = [
  'All',
  'Tamil',
  'Telugu',
  'Hindi',
  'Malayalam',
  'Kannada',
];

export const SongCatalog: React.FC<SongCatalogProps> = ({
  songs,
  userSongs,
  overrides,
  onAddSong,
  onDeleteUserSong,
  onUpdateSongOverride,
  onImportData,
  onSelectRaga,
}) => {
  const [query, setQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<'All' | SongLanguage>('All');
  const [composerFilter, setComposerFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUrlId, setEditingUrlId] = useState<string | null>(null);
  const [editingUrlValue, setEditingUrlValue] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state for adding a new song
  const [title, setTitle] = useState('');
  const [movie, setMovie] = useState('');
  const [year, setYear] = useState('');
  const [language, setLanguage] = useState<SongLanguage>('Tamil');
  const [composer, setComposer] = useState('');
  const [singers, setSingers] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedRagaIds, setSelectedRagaIds] = useState<string[]>(['mohanam']);
  const [ragaSearch, setRagaSearch] = useState('');

  const sortedRagas = useMemo(
    () => [...ALL_RAGAS].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const filteredRagasForPicker = useMemo(() => {
    const q = ragaSearch.trim().toLowerCase();
    if (!q) return sortedRagas.slice(0, 40);
    return sortedRagas
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          String(r.melakarthaNumber) === q ||
          (r.alternateNames ?? []).some((n) => n.toLowerCase().includes(q))
      )
      .slice(0, 40);
  }, [ragaSearch, sortedRagas]);

  const topComposers = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of songs) {
      counts.set(s.composer, (counts.get(s.composer) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      if (languageFilter !== 'All' && song.language !== languageFilter) return false;
      if (composerFilter !== 'all' && song.composer !== composerFilter) return false;
      if (!q) return true;

      const ragaNames = song.ragaIds
        .map((id) => RAGA_BY_ID[id]?.name ?? id)
        .join(' ')
        .toLowerCase();

      return (
        song.title.toLowerCase().includes(q) ||
        song.movie.toLowerCase().includes(q) ||
        song.composer.toLowerCase().includes(q) ||
        (song.singers ?? '').toLowerCase().includes(q) ||
        ragaNames.includes(q)
      );
    });
  }, [songs, query, languageFilter, composerFilter]);

  const handleToggleFormRaga = (id: string) => {
    setSelectedRagaIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateSong = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !movie.trim() || !composer.trim() || selectedRagaIds.length === 0) {
      return;
    }
    const cleanUrl =
      youtubeUrl.trim() ||
      `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${title.trim()} ${movie.trim()} ${composer.trim()} song`
      )}`;

    const newSong: MovieSong = {
      id: `user-${Date.now()}`,
      title: title.trim(),
      movie: movie.trim(),
      year: year ? Number(year) : undefined,
      language,
      composer: composer.trim(),
      singers: singers.trim() || undefined,
      ragaIds: selectedRagaIds,
      youtubeUrl: cleanUrl,
      youtubeVideoId: extractYouTubeVideoId(cleanUrl),
      notes: notes.trim() || undefined,
      isUserAdded: true,
      createdAt: new Date().toISOString(),
    };

    onAddSong(newSong);
    setTitle('');
    setMovie('');
    setYear('');
    setComposer('');
    setSingers('');
    setYoutubeUrl('');
    setNotes('');
    setShowAddForm(false);
  };

  const handleExport = () => {
    const payload = buildExportPayload(userSongs, overrides);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swarasangam-songs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        userSongs?: MovieSong[];
        overrides?: Record<string, SongOverride>;
      };
      onImportData(
        Array.isArray(parsed.userSongs) ? parsed.userSongs : [],
        parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {}
      );
      setImportStatus('Imported your custom tagged songs & YouTube links.');
      window.setTimeout(() => setImportStatus(null), 4000);
    } catch {
      setImportStatus('Could not parse JSON file. Please check the export format.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-2xl border border-[#E5D9C8] bg-[#FFFDF9] p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-[#1E1915] sm:text-3xl">
              Movie Song Raga Index
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#63564A]">
              Curated Tamil &amp; Telugu classics tagged by raga with YouTube links. Add your
              own movie songs or paste direct YouTube links — saved locally in your browser
              with one-click JSON export.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A63A24] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#8E2E1B]"
            >
              <Plus className="h-4 w-4" />
              {showAddForm ? 'Close Form' : 'Tag a Movie Song'}
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2C0] bg-[#FAF6F0] px-3 py-2 text-xs font-semibold text-[#4B3F34] transition hover:bg-[#F1E7D8]"
              title="Export your custom songs and YouTube link edits as JSON"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2C0] bg-white px-3 py-2 text-xs font-semibold text-[#4B3F34] transition hover:bg-[#FAF6F0]"
              title="Import previously exported JSON"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {importStatus && (
          <div className="mt-3 rounded-lg bg-[#E5F0F4] px-3 py-2 text-xs font-medium text-[#1F4E5F]">
            {importStatus}
          </div>
        )}

        {/* Add Song Drawer */}
        {showAddForm && (
          <form
            onSubmit={handleCreateSong}
            className="mt-5 rounded-xl border border-[#E2D3BE] bg-[#FAF6F0] p-4 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1E1915]">
                Tag a New Movie Song with YouTube Link
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-[#7A6B5D] hover:text-[#1E1915]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Song title *"
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              />
              <input
                required
                value={movie}
                onChange={(e) => setMovie(e.target.value)}
                placeholder="Movie name *"
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              />
              <input
                required
                value={composer}
                onChange={(e) => setComposer(e.target.value)}
                placeholder="Composer (e.g. Ilaiyaraaja, A.R. Rahman) *"
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SongLanguage)}
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              >
                {LANGUAGES.filter((l) => l !== 'All').map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <input
                value={singers}
                onChange={(e) => setSingers(e.target.value)}
                placeholder="Singers (optional)"
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              />
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year (optional)"
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              />
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="YouTube URL (https://www.youtube.com/watch?v=...)"
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              />
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Musical notes / Ragamalika details (optional)"
                className="rounded-lg border border-[#DCD0BE] bg-white px-3 py-2 text-sm focus:border-[#A63A24] focus:outline-none"
              />
            </div>

            {/* Raga Multi-Select */}
            <div className="mt-4">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#5C4E42]">
                  Select Associated Raga(s) * ({selectedRagaIds.length} selected)
                </label>
                <input
                  type="text"
                  value={ragaSearch}
                  onChange={(e) => setRagaSearch(e.target.value)}
                  placeholder="Filter ragas..."
                  className="rounded-md border border-[#DCD0BE] bg-white px-2.5 py-1 text-xs focus:border-[#A63A24] focus:outline-none"
                />
              </div>

              <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-[#E2D6C5] bg-white p-2.5">
                {filteredRagasForPicker.map((r) => {
                  const checked = selectedRagaIds.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleToggleFormRaga(r.id)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                        checked
                          ? 'bg-[#1F4E5F] text-white'
                          : 'bg-[#FAF6F0] text-[#4C3F34] hover:bg-[#EFE6D8]'
                      }`}
                    >
                      {r.name}
                      {r.kind === 'melakartha' ? ` (#${r.melakarthaNumber})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={selectedRagaIds.length === 0}
                className="rounded-xl bg-[#A63A24] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#8E2E1B] disabled:opacity-50"
              >
                Save Song to Browser Catalog
              </button>
            </div>
          </form>
        )}

        {/* Search & Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[230px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#918070]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search song, movie, composer, singer, or raga..."
              className="w-full rounded-xl border border-[#E0D3C1] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1E1915] placeholder-[#948373] focus:border-[#A63A24] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={composerFilter}
            onChange={(e) => setComposerFilter(e.target.value)}
            className="rounded-xl border border-[#E0D3C1] bg-[#FAF6F0] px-3 py-2 text-sm font-medium text-[#3B312A] focus:border-[#A63A24] focus:bg-white focus:outline-none"
          >
            <option value="all">All Composers</option>
            {topComposers.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguageFilter(lang)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  languageFilter === lang
                    ? 'bg-[#1F4E5F] text-white'
                    : 'bg-[#FAF6F0] text-[#5E5146] hover:bg-[#EFE6D8]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-[#7A6B5D]">
        <span>
          Showing <strong className="text-[#1E1915]">{filteredSongs.length}</strong> of{' '}
          {songs.length} tagged songs
        </span>
        {userSongs.length > 0 && (
          <span>{userSongs.length} custom song(s) saved in your browser</span>
        )}
      </div>

      {/* Song Grid */}
      {filteredSongs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CBB8] bg-[#FFFDF9] p-10 text-center text-sm text-[#6E6052]">
          No songs match your search. Try clearing a filter or click{' '}
          <strong className="text-[#A63A24]">Tag a Movie Song</strong> to add one!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredSongs.map((song) => {
            const isEditingUrl = editingUrlId === song.id;
            const hasDirectVideo = Boolean(song.youtubeVideoId);

            return (
              <article
                key={song.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E5D9C8] bg-[#FFFDF9] p-4 shadow-xs transition hover:border-[#C7B39B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#F5EEE3] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6E5C4B]">
                          {song.language}
                        </span>
                        {song.year && (
                          <span className="text-[11px] font-medium text-[#8C7B6B]">
                            {song.year}
                          </span>
                        )}
                        {song.isUserAdded && (
                          <span className="rounded bg-[#E5F0F4] px-2 py-0.5 text-[10px] font-bold text-[#1F4E5F]">
                            Custom Tag
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1.5 text-lg font-semibold text-[#1E1915]">
                        {song.title}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#63564A]">
                        <Film className="h-3.5 w-3.5 text-[#8C7B6B]" />
                        <span className="font-medium text-[#3B312A]">{song.movie}</span>
                        <span>·</span>
                        <span>{song.composer}</span>
                      </p>
                      {song.singers && (
                        <p className="mt-0.5 text-xs text-[#857566]">
                          Sung by {song.singers}
                        </p>
                      )}
                    </div>

                    {song.isUserAdded && (
                      <button
                        type="button"
                        onClick={() => onDeleteUserSong(song.id)}
                        className="rounded-lg p-1.5 text-[#9B8A7A] transition hover:bg-[#FBEAE3] hover:text-[#A63A24]"
                        title="Remove custom song"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Tagged Ragas */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {song.ragaIds.map((ragaId) => {
                      const raga = RAGA_BY_ID[ragaId];
                      if (!raga) return null;
                      return (
                        <button
                          key={ragaId}
                          type="button"
                          onClick={() => onSelectRaga(raga)}
                          className="rounded-full border border-[#D8C5B0] bg-[#FAF6F0] px-2.5 py-0.5 text-xs font-semibold text-[#8C2D19] transition hover:border-[#A63A24] hover:bg-[#FBEAE3]"
                        >
                          {raga.name}
                          {raga.kind === 'melakartha' ? ` #${raga.melakarthaNumber}` : ''}
                        </button>
                      );
                    })}
                  </div>

                  {song.notes && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#6E6052]">
                      {song.notes}
                    </p>
                  )}
                </div>

                {/* YouTube Action Footer */}
                <div className="mt-4 border-t border-[#EFE6D8] pt-3">
                  {isEditingUrl ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={editingUrlValue}
                        onChange={(e) => setEditingUrlValue(e.target.value)}
                        placeholder="Paste direct YouTube watch URL..."
                        className="flex-1 rounded-lg border border-[#DCD0BE] bg-white px-2.5 py-1.5 text-xs focus:border-[#A63A24] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (editingUrlValue.trim()) {
                            onUpdateSongOverride(song.id, {
                              ...overrides[song.id],
                              youtubeUrl: editingUrlValue.trim(),
                            });
                          }
                          setEditingUrlId(null);
                        }}
                        className="rounded-lg bg-[#1F4E5F] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingUrlId(null)}
                        className="rounded-lg px-2 py-1.5 text-xs text-[#7A6B5D] hover:bg-[#FAF6F0]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={song.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEECEC] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] transition hover:bg-[#FCD5D5]"
                      >
                        <Youtube className="h-4 w-4" />
                        {hasDirectVideo ? 'Watch on YouTube' : 'Find on YouTube'}
                        <ExternalLink className="h-3 w-3 opacity-75" />
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingUrlId(song.id);
                          setEditingUrlValue(hasDirectVideo ? song.youtubeUrl : '');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#7A6B5D] transition hover:bg-[#FAF6F0] hover:text-[#1E1915]"
                        title="Pin or update direct YouTube link"
                      >
                        <Link2 className="h-3 w-3" />
                        {hasDirectVideo ? 'Edit Link' : 'Pin YouTube URL'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
