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
      <div className="rounded-2xl border border-[#E5D9C8] bg-[#FFFDF9] p-5 shadow-xs">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-[#1E1915] sm:text-3xl">
              Derived Janya Ragas
            </h2>
            <p className="mt-1 text-sm text-[#63564A]">
              Explore pentatonic (Audava), hexatonic (Shadava), curved (Vakra), and
              chromatic (Bhashanga) ragas derived from their parent Melakarthas.
            </p>
          </div>
          <span className="rounded-full bg-[#E5F0F4] px-3 py-1 text-xs font-semibold text-[#1F4E5F]">
            {filtered.length} of {JANYA_RAGAS.length} Janya Ragas
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[230px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#918070]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Janya name, parent Melakartha, Hindustani equivalent, mood..."
              className="w-full rounded-xl border border-[#E0D3C1] bg-[#FAF6F0] py-2 pl-9 pr-3 text-sm text-[#1E1915] placeholder-[#948373] focus:border-[#A63A24] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={parentFilter}
            onChange={(e) => setParentFilter(e.target.value)}
            className="rounded-xl border border-[#E0D3C1] bg-[#FAF6F0] px-3 py-2 text-sm font-medium text-[#3B312A] focus:border-[#A63A24] focus:bg-white focus:outline-none"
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
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                traitFilter === chip.id
                  ? 'border-[#1F4E5F] bg-[#1F4E5F] text-white'
                  : 'border-[#E0D3C1] bg-white text-[#5E5146] hover:bg-[#FAF6F0]'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CBB8] bg-[#FFFDF9] p-10 text-center text-sm text-[#6E6052]">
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
                className="group flex flex-col justify-between rounded-2xl border border-[#E5D9C8] bg-[#FFFDF9] p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#1F4E5F]/50 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#E5F0F4] px-2 py-0.5 text-[10px] font-bold text-[#1F4E5F]">
                      Parent: #{raga.melakarthaNumber} {parent?.name}
                    </span>
                    {raga.isBhashanga && (
                      <span className="rounded bg-[#F6E9CE] px-1.5 py-0.5 text-[10px] font-semibold text-[#8A5A10]">
                        Bhashanga
                      </span>
                    )}
                    {raga.isVakra && (
                      <span className="rounded bg-[#EFE7F4] px-1.5 py-0.5 text-[10px] font-semibold text-[#5E3A7A]">
                        Vakra
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-lg font-semibold text-[#1E1915] group-hover:text-[#A63A24]">
                    {raga.name}
                  </h3>
                  {raga.mood && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#7D6E5E]">
                      {raga.mood}
                    </p>
                  )}

                  <div className="mt-3 space-y-1 rounded-xl bg-[#FAF6F0] px-3 py-2 font-swara text-xs text-[#43372D]">
                    <div className="truncate">
                      <span className="mr-1.5 font-sans text-[10px] font-bold text-[#8E7D6C]">↑</span>
                      {raga.arohanam.join(' ')}
                    </div>
                    <div className="truncate">
                      <span className="mr-1.5 font-sans text-[10px] font-bold text-[#8E7D6C]">↓</span>
                      {raga.avarohanam.join(' ')}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#EFE6D8] pt-2.5 text-xs">
                  <span className="text-[#7D6E5E]">{raga.scalePattern}</span>
                  <div className="flex items-center gap-2">
                    {songCount > 0 && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#A63A24]">
                        <Music className="h-3.5 w-3.5" />
                        {songCount}
                      </span>
                    )}
                    <ArrowRight className="h-3.5 w-3.5 text-[#1F4E5F] transition group-hover:translate-x-0.5" />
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
