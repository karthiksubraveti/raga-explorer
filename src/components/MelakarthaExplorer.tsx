import React, { useMemo, useState } from 'react';
import { GitBranch, Music, Search, Sparkles } from 'lucide-react';
import type { MovieSong, Raga } from '../types/raga';
import { CHAKRAS, JANYAS_BY_MELAKARTHA, MELAKARTHA_RAGAS } from '../data/ragas';

interface MelakarthaExplorerProps {
  songsByRaga: Record<string, MovieSong[]>;
  onSelectRaga: (raga: Raga) => void;
}

const POSITION_SYLLABLES = ['Pa', 'Sri', 'Go', 'Bhu', 'Ma', 'Sha'];

export const MelakarthaExplorer: React.FC<MelakarthaExplorerProps> = ({
  songsByRaga,
  onSelectRaga,
}) => {
  const [query, setQuery] = useState('');
  const [madhyamaFilter, setMadhyamaFilter] = useState<'all' | 'M1' | 'M2'>('all');
  const [onlyWithJanyas, setOnlyWithJanyas] = useState(false);
  const [onlyWithSongs, setOnlyWithSongs] = useState(false);
  const [hideVivadi, setHideVivadi] = useState(false);

  // Count songs directly on Melakartha + across its derived janyas
  const familySongCounts = useMemo(() => {
    const counts: Record<number, { direct: number; family: number }> = {};
    for (const mela of MELAKARTHA_RAGAS) {
      const direct = (songsByRaga[mela.id] ?? []).length;
      const janyas = JANYAS_BY_MELAKARTHA[mela.melakarthaNumber] ?? [];
      let janyaSongs = 0;
      for (const j of janyas) {
        janyaSongs += (songsByRaga[j.id] ?? []).length;
      }
      counts[mela.melakarthaNumber] = { direct, family: direct + janyaSongs };
    }
    return counts;
  }, [songsByRaga]);

  const filteredChakras = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAKRAS.filter((chakra) => {
      if (madhyamaFilter !== 'all' && chakra.madhyama !== madhyamaFilter) return false;
      return true;
    })
      .map((chakra) => {
        const ragas = MELAKARTHA_RAGAS.filter((r) => r.chakraIndex === chakra.index).filter(
          (r) => {
            if (hideVivadi && r.isVivadi) return false;
            const janyas = JANYAS_BY_MELAKARTHA[r.melakarthaNumber] ?? [];
            if (onlyWithJanyas && janyas.length === 0) return false;
            const songInfo = familySongCounts[r.melakarthaNumber];
            if (onlyWithSongs && songInfo.family === 0) return false;
            if (!q) return true;

            const matchesSelf =
              r.name.toLowerCase().includes(q) ||
              String(r.melakarthaNumber) === q ||
              r.chakraName.toLowerCase().includes(q) ||
              (r.alternateNames ?? []).some((n) => n.toLowerCase().includes(q)) ||
              (r.mood ?? '').toLowerCase().includes(q) ||
              (r.hindustaniEquivalent ?? '').toLowerCase().includes(q);

            const matchesChild = janyas.some((j) =>
              j.name.toLowerCase().includes(q)
            );
            return matchesSelf || matchesChild;
          }
        );

        return { chakra, ragas };
      })
      .filter((group) => group.ragas.length > 0);
  }, [query, madhyamaFilter, onlyWithJanyas, onlyWithSongs, hideVivadi, familySongCounts]);

  const totalVisible = filteredChakras.reduce((acc, g) => acc + g.ragas.length, 0);

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900 sm:text-3xl">
              72 Melakartha Raga System
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Organized across 12 Chakras — 36 Shuddha Madhyama (<span className="font-swara font-semibold text-zinc-700">M1</span>)
              and 36 Prati Madhyama (<span className="font-swara font-semibold text-zinc-700">M2</span>) parent scales.
            </p>
          </div>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
            Showing {totalVisible} of 72
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[230px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Melakartha, #number, Chakra, or child Janya..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-xl bg-zinc-100 p-1 text-xs font-medium">
            {(
              [
                { id: 'all', label: 'All 72' },
                { id: 'M1', label: 'Shuddha M1 (1–36)' },
                { id: 'M2', label: 'Prati M2 (37–72)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMadhyamaFilter(opt.id)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  madhyamaFilter === opt.id
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <FilterToggle
            active={onlyWithJanyas}
            onClick={() => setOnlyWithJanyas((v) => !v)}
            label="Has Derived Janyas"
          />
          <FilterToggle
            active={onlyWithSongs}
            onClick={() => setOnlyWithSongs((v) => !v)}
            label="Has Movie Songs"
          />
          <FilterToggle
            active={hideVivadi}
            onClick={() => setHideVivadi((v) => !v)}
            label="Hide Vivadi Melas"
          />
        </div>
      </div>

      {/* Chakra Sections */}
      {filteredChakras.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-10 text-center text-sm text-zinc-500">
          No Melakartha ragas match your current filters.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredChakras.map(({ chakra, ragas }) => (
            <section
              key={chakra.index}
              className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg font-display text-sm font-semibold text-white ${
                      chakra.madhyama === 'M1' ? 'bg-zinc-900' : 'bg-[#B44329]'
                    }`}
                  >
                    {chakra.index}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-zinc-900">
                      {chakra.name} Chakra{' '}
                      <span className="font-sans text-xs font-normal text-zinc-400">
                        ({chakra.range[0]}–{chakra.range[1]})
                      </span>
                    </h3>
                    <p className="text-xs text-zinc-500">{chakra.sanskritMeaning}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-swara text-xs font-medium">
                  <span className="rounded-md bg-white px-2.5 py-1 text-zinc-600 ring-1 ring-zinc-200">
                    S {chakra.purvanga[0]} {chakra.purvanga[1]} {chakra.madhyama} P
                  </span>
                </div>
              </div>

              <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {ragas.map((raga) => {
                  const janyas = JANYAS_BY_MELAKARTHA[raga.melakarthaNumber] ?? [];
                  const songInfo = familySongCounts[raga.melakarthaNumber];
                  const posIdx = (raga.melakarthaNumber - 1) % 6;

                  return (
                    <button
                      key={raga.id}
                      type="button"
                      onClick={() => onSelectRaga(raga)}
                      className="group flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/40 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-white hover:shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-swara text-xs font-semibold text-[#B44329]">
                            #{raga.melakarthaNumber}{' '}
                            <span className="font-sans font-normal text-zinc-400">
                              · {POSITION_SYLLABLES[posIdx]}
                            </span>
                          </span>
                          <div className="flex items-center gap-1">
                            {raga.isVivadi && (
                              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                                Vivadi
                              </span>
                            )}
                            {raga.alternateNames && raga.alternateNames.length > 0 && (
                              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700">
                                {raga.alternateNames[0]}
                              </span>
                            )}
                          </div>
                        </div>

                        <h4 className="mt-1 text-base font-semibold text-zinc-900 group-hover:text-[#B44329]">
                          {raga.name}
                        </h4>

                        <div className="mt-2 font-swara text-xs text-zinc-500">
                          {raga.swaras.join(' ')}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-zinc-100 pt-2.5 text-[11px] font-medium text-zinc-500">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            janyas.length > 0 ? 'text-zinc-700' : 'opacity-50'
                          }`}
                        >
                          <GitBranch className="h-3 w-3" />
                          {janyas.length} {janyas.length === 1 ? 'Janya' : 'Janyas'}
                        </span>
                        {songInfo.family > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#B44329]">
                            <Music className="h-3 w-3" />
                            {songInfo.family} {songInfo.family === 1 ? 'song' : 'songs'}
                          </span>
                        )}
                        {raga.hindustaniEquivalent && (
                          <span className="ml-auto inline-flex items-center gap-1 truncate text-zinc-400">
                            <Sparkles className="h-3 w-3 shrink-0" />
                            <span className="truncate">{raga.hindustaniEquivalent}</span>
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

const FilterToggle: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
}> = ({ active, onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
      active
        ? 'border-zinc-900 bg-zinc-900 text-white'
        : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
    }`}
  >
    {label}
  </button>
);
