import React, { useMemo, useState } from 'react';
import { ArrowRight, Music, Search } from 'lucide-react';
import type { MovieSong, Raga } from '../types/raga';
import { JANYA_RAGAS, MELAKARTHA_BY_NUMBER, MELAKARTHA_RAGAS } from '../data/ragas';

interface JanyaExplorerProps {
  songsByRaga: Record<string, MovieSong[]>;
  onSelectRaga: (raga: Raga) => void;
}

export const JanyaExplorer: React.FC<JanyaExplorerProps> = ({
  songsByRaga,
  onSelectRaga,
}) => {
  const [query, setQuery] = useState('');
  const [parentFilter, setParentFilter] = useState<string>('all');
  const [traitFilter, setTraitFilter] = useState<
    'all' | 'audava' | 'shadava' | 'vakra' | 'bhashanga' | 'songs'
  >('all');

  const parentsWithJanyas = useMemo(() => {
    const nums = new Set(JANYA_RAGAS.map((j) => j.melakarthaNumber));
    return MELAKARTHA_RAGAS.filter((m) => nums.has(m.melakarthaNumber));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JANYA_RAGAS.filter((raga) => {
      if (parentFilter !== 'all' && String(raga.melakarthaNumber) !== parentFilter) {
        return false;
      }
      if (traitFilter === 'audava' && !raga.scalePattern.includes('Audava')) return false;
      if (traitFilter === 'shadava' && !raga.scalePattern.includes('Shadava')) return false;
      if (traitFilter === 'vakra' && !raga.isVakra) return false;
      if (traitFilter === 'bhashanga' && !raga.isBhashanga) return false;
      if (traitFilter === 'songs' && (songsByRaga[raga.id] ?? []).length === 0) return false;

      if (!q) return true;
      const parent = MELAKARTHA_BY_NUMBER[raga.melakarthaNumber];
      return (
        raga.name.toLowerCase().includes(q) ||
        (raga.alternateNames ?? []).some((n) => n.toLowerCase().includes(q)) ||
        (parent?.name.toLowerCase().includes(q) ?? false) ||
        (raga.hindustaniEquivalent ?? '').toLowerCase().includes(q) ||
        (raga.mood ?? '').toLowerCase().includes(q)
      );
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [query, parentFilter, traitFilter, songsByRaga]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900 sm:text-3xl">
              Derived Janya Ragas
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Explore pentatonic (Audava), hexatonic (Shadava), curved (Vakra), and
              chromatic (Bhashanga) ragas derived from their parent Melakarthas.
            </p>
          </div>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
            {filtered.length} of {JANYA_RAGAS.length} Janyas
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[230px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Janya name, parent Melakartha, Hindustani equivalent, mood..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={parentFilter}
            onChange={(e) => setParentFilter(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-700 focus:border-zinc-400 focus:bg-white focus:outline-none"
          >
            <option value="all">All Parent Melakarthas</option>
            {parentsWithJanyas.map((m) => (
              <option key={m.id} value={String(m.melakarthaNumber)}>
                #{m.melakarthaNumber} {m.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Janyas' },
              { id: 'audava', label: 'Audava (5-note)' },
              { id: 'shadava', label: 'Shadava (6-note)' },
              { id: 'vakra', label: 'Vakra (Curved)' },
              { id: 'bhashanga', label: 'Bhashanga (Anya Swara)' },
              { id: 'songs', label: 'With Movie Songs' },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setTraitFilter(chip.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                traitFilter === chip.id
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-10 text-center text-sm text-zinc-500">
          No derived ragas match your current filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((raga) => {
            const parent = MELAKARTHA_BY_NUMBER[raga.melakarthaNumber];
            const songCount = (songsByRaga[raga.id] ?? []).length;

            return (
              <button
                key={raga.id}
                type="button"
                onClick={() => onSelectRaga(raga)}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-zinc-500">
                    <span>
                      Parent #{raga.melakarthaNumber} · {parent?.name}
                    </span>
                    {raga.isBhashanga && <span>· Bhashanga</span>}
                    {raga.isVakra && <span>· Vakra</span>}
                  </div>

                  <h3 className="mt-1.5 text-lg font-semibold text-zinc-900 group-hover:text-[#B44329]">
                    {raga.name}
                  </h3>
                  {raga.mood && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                      {raga.mood}
                    </p>
                  )}

                  <div className="mt-3 space-y-1 rounded-xl bg-zinc-50 px-3 py-2 font-swara text-xs text-zinc-600">
                    <div className="truncate">
                      <span className="mr-1.5 font-sans text-[10px] font-semibold text-zinc-400">↑</span>
                      {raga.arohanam.join(' ')}
                    </div>
                    <div className="truncate">
                      <span className="mr-1.5 font-sans text-[10px] font-semibold text-zinc-400">↓</span>
                      {raga.avarohanam.join(' ')}
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs">
                  <span className="text-zinc-500">{raga.scalePattern}</span>
                  <div className="flex items-center gap-2">
                    {songCount > 0 && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#B44329]">
                        <Music className="h-3.5 w-3.5" />
                        {songCount}
                      </span>
                    )}
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-zinc-900" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
