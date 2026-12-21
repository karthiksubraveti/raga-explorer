import React, { useMemo, useState } from 'react';
import { Compass, Gamepad2, GitBranch, Grid, Music, Music2 } from 'lucide-react';
import type { MovieSong, Raga } from './types/raga';
import { ALL_RAGAS, JANYA_RAGAS, MELAKARTHA_RAGAS } from './data/ragas';
import {
  loadSongOverrides,
  loadUserSongs,
  mergeAllSongs,
  saveSongOverrides,
  type SongOverride,
} from './utils/storage';
import { RagaIdentifier } from './components/RagaIdentifier';
import { MelakarthaExplorer } from './components/MelakarthaExplorer';
import { JanyaExplorer } from './components/JanyaExplorer';
import { RagaDetailModal } from './components/RagaDetailModal';
import { RagaGame } from './components/RagaGame';
import { WesternClassical } from './components/WesternClassical';

type TabId = 'identify' | 'melakartha' | 'janya' | 'game' | 'western';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('identify');
  const [selectedRaga, setSelectedRaga] = useState<Raga | null>(null);

  const [userSongs] = useState<MovieSong[]>(() => loadUserSongs());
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

  const handleUpdateSongOverride = (songId: string, override: SongOverride) => {
    setOverrides((prev) => {
      const next = { ...prev, [songId]: override };
      saveSongOverrides(next);
      return next;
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
      id: 'game',
      label: 'Play & Learn',
      icon: <Gamepad2 className="h-4 w-4" />,
    },
    {
      id: 'western',
      label: 'Western',
      icon: <Music className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-[#111827]">
      {/* Minimalist Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
              <Music2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
                SwaraSangam
              </h1>
              <p className="text-[11px] text-zinc-500">
                Carnatic Raga Explorer &amp; Film Song Index
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-100/90 p-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-200/80 text-zinc-600'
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
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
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
        {activeTab === 'game' && (
          <RagaGame songs={allSongs} onSelectRaga={(r) => setSelectedRaga(r)} />
        )}
        {activeTab === 'western' && <WesternClassical />}
      </main>

      {/* Minimal Footer */}
      <footer className="mt-16 border-t border-zinc-200/80 bg-white py-6 text-center text-xs text-zinc-500">
        <div className="mx-auto max-w-6xl px-4">
          <p>
            SwaraSangam · {MELAKARTHA_RAGAS.length} Melakarthas · {JANYA_RAGAS.length} Derived
            Janyas · {allSongs.length} Tagged Film Songs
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
