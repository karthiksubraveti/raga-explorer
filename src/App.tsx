import React, { useMemo, useState } from 'react';
import { Compass, Film, GitBranch, Grid, Music2 } from 'lucide-react';
import type { MovieSong, Raga } from './types/raga';
import { ALL_RAGAS, JANYA_RAGAS, MELAKARTHA_RAGAS } from './data/ragas';
import {
  loadSongOverrides,
  loadUserSongs,
  mergeAllSongs,
  saveSongOverrides,
  saveUserSongs,
  type SongOverride,
} from './utils/storage';
import { RagaIdentifier } from './components/RagaIdentifier';
import { MelakarthaExplorer } from './components/MelakarthaExplorer';
import { JanyaExplorer } from './components/JanyaExplorer';
import { SongCatalog } from './components/SongCatalog';
import { RagaDetailModal } from './components/RagaDetailModal';

type TabId = 'identify' | 'melakartha' | 'janya' | 'songs';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('identify');
  const [selectedRaga, setSelectedRaga] = useState<Raga | null>(null);

  const [userSongs, setUserSongs] = useState<MovieSong[]>(() => loadUserSongs());
  const [overrides, setOverrides] = useState<Record<string, SongOverride>>(() =>
    loadSongOverrides()
  );

  const allSongs = useMemo(
    () => mergeAllSongs(userSongs, overrides),
    [userSongs, overrides]
  );

  const songsByRaga = useMemo(() => {
    const map: Record<string, MovieSong[]> = {};
    for (const r of ALL_RAGAS) {
      map[r.id] = [];
    }
    for (const song of allSongs) {
      for (const ragaId of song.ragaIds) {
        if (!map[ragaId]) map[ragaId] = [];
        map[ragaId].push(song);
      }
    }
    return map;
  }, [allSongs]);

  const handleAddSong = (song: MovieSong) => {
    setUserSongs((prev) => {
      const next = [song, ...prev];
      saveUserSongs(next);
      return next;
    });
  };

  const handleDeleteUserSong = (id: string) => {
    setUserSongs((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveUserSongs(next);
      return next;
    });
  };

  const handleUpdateSongOverride = (songId: string, override: SongOverride) => {
    setOverrides((prev) => {
      const next = { ...prev, [songId]: override };
      saveSongOverrides(next);
      return next;
    });
  };

  const handleImportData = (
    importedUserSongs: MovieSong[],
    importedOverrides: Record<string, SongOverride>
  ) => {
    setUserSongs((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const merged = [
        ...importedUserSongs.filter((s) => !existingIds.has(s.id)),
        ...prev,
      ];
      saveUserSongs(merged);
      return merged;
    });
    setOverrides((prev) => {
      const merged = { ...prev, ...importedOverrides };
      saveSongOverrides(merged);
      return merged;
    });
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode; count?: number }[] = [
    {
      id: 'identify',
      label: 'Identify Raga',
      icon: <Compass className="h-4 w-4" />,
    },
    {
      id: 'melakartha',
      label: '72 Melakarthas',
      icon: <Grid className="h-4 w-4" />,
      count: MELAKARTHA_RAGAS.length,
    },
    {
      id: 'janya',
      label: 'Derived Janyas',
      icon: <GitBranch className="h-4 w-4" />,
      count: JANYA_RAGAS.length,
    },
    {
      id: 'songs',
      label: 'Movie Songs',
      icon: <Film className="h-4 w-4" />,
      count: allSongs.length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1E1915]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#E5D9C8] bg-[#FAF6F0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A63A24] text-white shadow-xs">
              <Music2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#1E1915] sm:text-2xl">
                SwaraSangam
              </h1>
              <p className="text-[11px] font-medium text-[#7A6B5D]">
                72 Melakarthas · Derived Janyas · Tamil &amp; Telugu Film Index
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E2D5C3] bg-[#F4EDE2] p-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-[#FFFDF9] text-[#A63A24] shadow-xs'
                      : 'text-[#625448] hover:text-[#1E1915]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? 'bg-[#FBEAE3] text-[#9B331D]'
                          : 'bg-[#E8DDD0] text-[#6B5D50]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'identify' && (
          <RagaIdentifier
            songsByRaga={songsByRaga}
            onSelectRaga={(r) => setSelectedRaga(r)}
          />
        )}
        {activeTab === 'melakartha' && (
          <MelakarthaExplorer
            songsByRaga={songsByRaga}
            onSelectRaga={(r) => setSelectedRaga(r)}
          />
        )}
        {activeTab === 'janya' && (
          <JanyaExplorer
            songsByRaga={songsByRaga}
            onSelectRaga={(r) => setSelectedRaga(r)}
          />
        )}
        {activeTab === 'songs' && (
          <SongCatalog
            songs={allSongs}
            userSongs={userSongs}
            overrides={overrides}
            onAddSong={handleAddSong}
            onDeleteUserSong={handleDeleteUserSong}
            onUpdateSongOverride={handleUpdateSongOverride}
            onImportData={handleImportData}
            onSelectRaga={(r) => setSelectedRaga(r)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t border-[#E5D9C8] bg-[#F5EEE3]/70 py-6 text-center text-xs text-[#7A6B5D]">
        <div className="mx-auto max-w-6xl px-4">
          <p>
            SwaraSangam — Static Carnatic Raga Explorer ({MELAKARTHA_RAGAS.length} Melakarthas,{' '}
            {JANYA_RAGAS.length} Derived Janyas, {allSongs.length} Tagged Film Songs).
          </p>
          <p className="mt-1">
            Custom song tags &amp; YouTube links are saved in your browser&apos;s{' '}
            <code className="rounded bg-[#EAE0D2] px-1 py-0.5 text-[11px]">localStorage</code>{' '}
            and can be exported anytime.
          </p>
        </div>
      </footer>

      <RagaDetailModal
        raga={selectedRaga}
        songsByRaga={songsByRaga}
        overrides={overrides}
        onUpdateSongOverride={handleUpdateSongOverride}
        onClose={() => setSelectedRaga(null)}
        onSelectRaga={(r) => setSelectedRaga(r)}
      />
    </div>
  );
}

export default App;
