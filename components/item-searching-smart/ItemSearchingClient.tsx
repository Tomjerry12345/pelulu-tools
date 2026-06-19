"use client";

import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import type {
  XtallItem,
  EquipItem,
  ActiveMode,
  SortKey,
  XtallSubType,
  EquipSubType,
  Counts,
} from "@/lib/item-filtering/types";
import { EQUIP_TYPES, XTALL_TYPES } from "@/lib/item-filtering/types";
import {
  hasUpgradeLink,
  splitIntoChains,
  buildXtallToken,
  buildEquipToken,
} from "@/lib/item-filtering/utils";
import XtallCard from "./XtallCard";
import EquipCard from "./EquipCard";

// ─── Constants ────────────────────────────────────────────────────────────
const CHUNK_SIZE = 80;
const LOWER_IS_BETTER_STATS = ["revive time %", "cast time", "cooldown"];

// Parse "DD/MM/YYYY HH:mm" → timestamp (ms). Returns 0 if invalid/absent.
const parseDateAdding = (d?: string): number => {
  if (!d) return 0;
  // format: "DD/MM/YYYY HH:mm"
  const [datePart, timePart] = d.split(" ");
  if (!datePart) return 0;
  const [dd, mm, yyyy] = datePart.split("/");
  const [hh, min] = (timePart ?? "00:00").split(":");
  const ts = Date.UTC(
    Number(yyyy),
    Number(mm) - 1,
    Number(dd),
    Number(hh),
    Number(min),
  );
  return isNaN(ts) ? 0 : ts;
};

const EQUIP_LABELS: Record<string, string> = {
  "1h": "1H",
  "2h": "2H",
  bowgun: "Bowgun",
  bow: "Bow",
  knuckle: "Knuckle",
  magic_device: "Magic Device",
  staff: "Staff",
  katana: "Katana",
  halberd: "Halberd",
  arrow: "Arrow",
  dagger: "Dagger",
  shield: "Shield",
  ninjutsu_scroll: "Ninjutsu Scroll",
  armor: "Armor",
  additional: "Additional",
  special: "Special",
};

// ─── Chip variant styles ───────────────────────────────────────────────────
const CHIP_VARIANTS: Record<string, { base: string; active: string }> = {
  all: {
    base: "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10",
    active:
      "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-900/40",
  },
  xtall: {
    base: "bg-violet-900/20 text-violet-300 border border-violet-800/30 hover:bg-violet-800/30",
    active:
      "bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-900/40",
  },
  equip: {
    base: "bg-amber-900/20 text-amber-300 border border-amber-800/30 hover:bg-amber-800/30",
    active:
      "bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-900/40",
  },
  "sub-all": {
    base: "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10",
    active: "bg-slate-600 text-white border-slate-500",
  },
  "sub-normal": {
    base: "bg-sky-900/20 text-sky-300 border border-sky-800/30 hover:bg-sky-800/30",
    active: "bg-sky-600 text-white border-sky-500",
  },
  "sub-weapon": {
    base: "bg-red-900/20 text-red-300 border border-red-800/30 hover:bg-red-800/30",
    active: "bg-red-600 text-white border-red-500",
  },
  "sub-armor": {
    base: "bg-emerald-900/20 text-emerald-300 border border-emerald-800/30 hover:bg-emerald-800/30",
    active: "bg-emerald-600 text-white border-emerald-500",
  },
  "sub-additional": {
    base: "bg-orange-900/20 text-orange-300 border border-orange-800/30 hover:bg-orange-800/30",
    active: "bg-orange-600 text-white border-orange-500",
  },
  "sub-special": {
    base: "bg-fuchsia-900/20 text-fuchsia-300 border border-fuchsia-800/30 hover:bg-fuchsia-800/30",
    active: "bg-fuchsia-600 text-white border-fuchsia-500",
  },
};

// ─── Helpers (module-level, never re-created) ─────────────────────────────
// SESUDAH — lebih loose, cukup word-boundary prefix
const statMatches = (statName: string, term: string): boolean => {
  const s = statName.toLowerCase();
  const t = term.toLowerCase();
  // Cari term di posisi manapun, tapi harus di awal kata
  const idx = s.indexOf(t);
  if (idx === -1) return false;
  // Harus dimulai dari awal kata (posisi 0 atau setelah spasi)
  if (idx > 0 && s[idx - 1] !== " ") return false;
  return true;
};

// ─── Types ────────────────────────────────────────────────────────────────
interface Props {
  initialXtall: Record<string, unknown[]>;
  initialEquip: Record<string, unknown[]>;
}

// ─── Component ────────────────────────────────────────────────────────────
export default function ItemSearchingClient({
  initialXtall,
  initialEquip,
}: Props) {
  const [activeMode, setActiveMode] = useState<ActiveMode>("all");
  const [activeXtall, setActiveXtall] = useState<XtallSubType>("all");
  const [activeEquip, setActiveEquip] = useState<EquipSubType>("all");
  const [showHint, setShowHint] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [renderOffset, setRenderOffset] = useState(CHUNK_SIZE);

  const [showXtallSub, setShowXtallSub] = useState(true);
  const [showEquipSub, setShowEquipSub] = useState(true);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const searchDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Build data + stat name index once ──────────────────────────────────
  const [xtallData, equipData, nameIdx, statNameArr] = useMemo(() => {
    const xtallTypeMap: Record<string, string> = {
      normal: "Normal Crysta",
      weapon: "Weapon Crysta",
      armor: "Armor Crysta",
      additional: "Additional Crysta",
      special: "Special Crysta",
    };

    const xItems: XtallItem[] = [];
    Object.entries(initialXtall).forEach(([key, arr]) => {
      const type = xtallTypeMap[key] ?? key;
      arr.forEach((item) => {
        const d = {
          ...(item as object),
          _source: type,
          _category: "xtall" as const,
          _idx: xItems.length,
          _token: "",
        } as XtallItem;
        d._token = buildXtallToken(d);
        xItems.push(d);
      });
    });
    xItems.forEach((d, i) => (d._idx = i));

    const eItems: EquipItem[] = [];
    Object.entries(initialEquip).forEach(([key, arr]) => {
      arr.forEach((item) => {
        const d = {
          ...(item as object),
          _equipType: key,
          _category: "equip" as const,
          _idx: eItems.length,
          _token: "",
        } as EquipItem;
        d._token = buildEquipToken(d);
        eItems.push(d);
      });
    });
    eItems.forEach((d, i) => (d._idx = i));

    const idx: Record<string, XtallItem> = {};
    xItems.forEach((d) => (idx[d.name.toLowerCase()] = d));

    const statSet = new Set<string>();
    const statArr: string[] = [];
    const addStat = (stat: string) => {
      const lower = stat.toLowerCase();
      if (!statSet.has(lower)) {
        statSet.add(lower);
        statArr.push(lower);
      }
    };
    xItems.forEach((d) =>
      (d.stats ?? []).forEach(
        (s: { stat?: string }) => s.stat && addStat(s.stat),
      ),
    );
    eItems.forEach((d) =>
      (d.stats ?? []).forEach(
        (s: { stat?: string }) => s.stat && addStat(s.stat),
      ),
    );
    return [xItems, eItems, idx, statArr];
  }, [initialXtall, initialEquip]);

  // ─── Total counts (tidak berubah, untuk badge "X items loaded") ───────────
  const counts = useMemo<Counts>(() => {
    const xtallSub: Record<string, number> = {};
    XTALL_TYPES.forEach((t) => (xtallSub[t] = 0));
    xtallData.forEach((d) => {
      if (xtallSub[d._source] !== undefined) xtallSub[d._source]++;
    });

    const equipSub: Record<string, number> = {};
    EQUIP_TYPES.forEach((t) => (equipSub[t] = 0));
    equipData.forEach((d) => {
      if (equipSub[d._equipType] !== undefined) equipSub[d._equipType]++;
    });

    return {
      all: xtallData.length + equipData.length,
      xtall: xtallData.length,
      equip: equipData.length,
      xtallSub,
      equipSub,
    };
  }, [xtallData, equipData]);

  // ─── Filter & sort ───────────────────────────────────────────────────────
  const { chains, nonChainXtall, filteredEquip, isStatSearch } = useMemo(() => {
    const terms = search
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const isStatSearch =
      terms.length > 0 &&
      terms.some((t) => statNameArr.some((s) => statMatches(s, t)));

    const isLowerBetter = terms.some((t) =>
      LOWER_IS_BETTER_STATS.some((s) => s.includes(t) || t.includes(s)),
    );

    let xFiltered: XtallItem[] = [];
    let eFiltered: EquipItem[] = [];

    if (activeMode === "all" || activeMode === "xtall") {
      xFiltered = xtallData.filter((d) => {
        if (activeXtall !== "all" && d._source !== activeXtall) return false;
        if (terms.length === 0) return true;
        return terms.every((t) => d._token.includes(t));
      });
    }
    if (activeMode === "all" || activeMode === "equip") {
      eFiltered = equipData.filter((d) => {
        if (activeEquip !== "all" && d._equipType !== activeEquip) return false;
        if (terms.length === 0) return true;
        return terms.every((t) => d._token.includes(t));
      });
    }

    const typeOrder = [
      "Normal Crysta",
      "Weapon Crysta",
      "Armor Crysta",
      "Additional Crysta",
      "Special Crysta",
    ];

    const buildStatCache = <
      T extends { stats?: { stat?: string; amount?: number }[] },
    >(
      arr: T[],
    ): Map<T, number> => {
      const cache = new Map<T, number>();
      arr.forEach((item) => {
        const matched = (item.stats ?? []).filter((s) =>
          terms.some((t) => statMatches(s.stat ?? "", t)),
        );
        let val: number;
        if (matched.length === 0) {
          val = isLowerBetter ? Infinity : -Infinity;
        } else {
          val = isLowerBetter
            ? matched.reduce((min, s) => Math.min(min, s.amount ?? 0), Infinity)
            : matched.reduce(
                (max, s) => Math.max(max, s.amount ?? 0),
                -Infinity,
              );
        }
        cache.set(item, val);
      });
      return cache;
    };

    const sortArr = <
      T extends { name?: string; stats?: { stat?: string; amount?: number }[] },
    >(
      arr: T[],
      typeKey?: keyof T,
    ) => {
      if (isStatSearch) {
        const cache = buildStatCache(arr);
        arr.sort((a, b) =>
          isLowerBetter
            ? (cache.get(a) ?? 0) - (cache.get(b) ?? 0)
            : (cache.get(b) ?? 0) - (cache.get(a) ?? 0),
        );
        return;
      }
      if (sort === "name")
        arr.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
      else if (sort === "name-desc")
        arr.sort((a, b) => (b.name ?? "").localeCompare(a.name ?? ""));
      else if (sort === "type" && typeKey)
        arr.sort(
          (a, b) =>
            typeOrder.indexOf(a[typeKey] as string) -
              typeOrder.indexOf(b[typeKey] as string) ||
            (a.name ?? "").localeCompare(b.name ?? ""),
        );
      else if (sort === "stats-desc")
        arr.sort((a, b) => (b.stats?.length ?? 0) - (a.stats?.length ?? 0));
      else if (sort === "newest")
        arr.sort(
          (a, b) =>
            parseDateAdding((b as { date_adding?: string }).date_adding) -
            parseDateAdding((a as { date_adding?: string }).date_adding),
        );
    };

    let separateChains: XtallItem[][] = [];
    let nonChain = xFiltered;

    if (terms.length > 0 && xFiltered.length > 0) {
      const withUpgrade = xFiltered.filter(hasUpgradeLink);
      nonChain = xFiltered.filter((d) => !hasUpgradeLink(d));
      if (withUpgrade.length > 0) {
        const rawChains = splitIntoChains(withUpgrade, nameIdx, activeXtall);

        separateChains = rawChains
          .map((chain) => {
            // Cek apakah minimal satu item dalam chain match search
            const hasAnyMatch = chain.some((item) =>
              terms.every((t) => item._token.includes(t)),
            );

            if (!hasAnyMatch) return null;

            // Kalau stat search: trim item yang tidak relevan di ujung chain
            if (isStatSearch) {
              const matchedIndices = new Set(
                chain
                  .map((item, i) =>
                    terms.every((t) => item._token.includes(t)) ? i : -1,
                  )
                  .filter((i) => i !== -1),
              );

              return chain.filter((_, i) => {
                if (matchedIndices.has(i)) return true;
                return [...matchedIndices].some((mi) => mi > i);
              });
            }

            // Kalau name/normal search: tampilkan full chain
            return chain;
          })
          .filter(
            (chain): chain is XtallItem[] => chain !== null && chain.length > 0,
          );
      }
    }

    sortArr(nonChain, "_source" as keyof XtallItem);
    sortArr(eFiltered, "_equipType" as keyof EquipItem);

    if (isStatSearch && separateChains.length > 0) {
      const chainValCache = new Map<XtallItem[], number>();
      separateChains.forEach((chain) => {
        const cache = buildStatCache(chain);
        const vals = chain.map(
          (item) => cache.get(item) ?? (isLowerBetter ? Infinity : -Infinity),
        );
        chainValCache.set(
          chain,
          isLowerBetter ? Math.min(...vals) : Math.max(...vals),
        );
      });
      separateChains.sort((a, b) =>
        isLowerBetter
          ? (chainValCache.get(a) ?? 0) - (chainValCache.get(b) ?? 0)
          : (chainValCache.get(b) ?? 0) - (chainValCache.get(a) ?? 0),
      );
    }

    return {
      chains: separateChains,
      nonChainXtall: nonChain,
      filteredEquip: eFiltered,
      isStatSearch,
    };
  }, [
    xtallData,
    equipData,
    nameIdx,
    statNameArr,
    activeMode,
    activeXtall,
    activeEquip,
    search,
    sort,
  ]);

  // ─── Filtered counts (update sesuai hasil pencarian) ─────────────────────
  const filteredCounts = useMemo<Counts>(() => {
    const terms = search
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    // ─── Xtall ───────────────────────────────────────────────────
    const xtallSub: Record<string, number> = {};
    XTALL_TYPES.forEach((t) => (xtallSub[t] = 0));

    // Semua xtall yang match search — tanpa activeXtall sama sekali
    const allMatchedXtall = xtallData.filter((d) => {
      if (terms.length === 0) return true;
      return terms.every((t) => d._token.includes(t));
    });
    allMatchedXtall.forEach((d) => {
      if (xtallSub[d._source] !== undefined) xtallSub[d._source]++;
    });

    // ─── Equip ───────────────────────────────────────────────────
    const equipSub: Record<string, number> = {};
    EQUIP_TYPES.forEach((t) => (equipSub[t] = 0));

    // Semua equip yang match search — tanpa activeEquip sama sekali
    const allMatchedEquip = equipData.filter((d) => {
      if (terms.length === 0) return true;
      return terms.every((t) => d._token.includes(t));
    });
    allMatchedEquip.forEach((d) => {
      if (equipSub[d._equipType] !== undefined) equipSub[d._equipType]++;
    });

    return {
      // Badge All/Xtall/Equip: ignore sub-filter, hanya search term
      all: allMatchedXtall.length + allMatchedEquip.length,
      xtall: allMatchedXtall.length,
      equip: allMatchedEquip.length,
      xtallSub,
      equipSub,
    };
  }, [xtallData, equipData, search]); // ← activeXtall & activeEquip DIHAPUS dari deps

  // ─── Reset offset when filters change ────────────────────────────────────
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRenderOffset(CHUNK_SIZE);
  }, [search, activeMode, activeXtall, activeEquip, sort]);

  // ─── Infinite scroll ─────────────────────────────────────────────────────
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting)
          setRenderOffset((prev) => prev + CHUNK_SIZE);
      },
      { rootMargin: "300px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [chains, nonChainXtall, filteredEquip]);

  // ─── Flat list for rendering ──────────────────────────────────────────────
  const flatList = useMemo(
    () => [
      ...nonChainXtall.map((d) => ({ type: "xtall" as const, d })),
      ...filteredEquip.map((d) => ({ type: "equip" as const, d })),
    ],
    [nonChainXtall, filteredEquip],
  );

  const visibleFlat = flatList.slice(0, renderOffset);
  const chainTotal = chains.reduce((s, c) => s + c.length, 0);
  const totalVisible = chainTotal + nonChainXtall.length + filteredEquip.length;

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value;
      if (searchDebounce.current) clearTimeout(searchDebounce.current);
      searchDebounce.current = setTimeout(() => setSearch(v), 300);
    },
    [],
  );

  const handleSetMode = (mode: ActiveMode) => {
    setActiveMode(mode);
    if (mode !== "xtall") setActiveXtall("all");
    if (mode !== "equip") setActiveEquip("all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSetXtall = (t: XtallSubType) => {
    setActiveXtall(t);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSetEquip = (t: EquipSubType) => {
    setActiveEquip(t);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#07111e] p-2.5 font-(family-name:--font-nunito)]">
      {/* ── Sticky Header ── */}
      <div className="sticky top-0 z-50 bg-[#07111e]/95 backdrop-blur-md border-b border-white/10 shadow-xl shadow-black/30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-3">
          {/* Top row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-white text-lg tracking-tight">
              <LogoSvg />
              Items Searching Smart
            </div>
            {/* Badge tetap pakai counts.all (total keseluruhan) */}
            <div className="text-xs font-medium text-indigo-300 bg-indigo-900/30 border border-indigo-700/40 rounded-full px-3 py-1">
              {`${counts.all} Item${counts.all !== 1 ? "s" : ""} loaded`}
            </div>
          </div>

          {/* Search */}
          <div className="relative flex items-center">
            <span className="absolute left-3 text-gray-500 pointer-events-none">
              <SearchIcon />
            </span>
            <input
              type="text"
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-9 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
              placeholder="Search by name, stat, monster, map, or upgrade..."
              autoComplete="off"
              onChange={handleSearchChange}
            />
            <button
              className="absolute right-2.5 text-gray-500 hover:text-indigo-400 transition-colors cursor-pointer"
              onClick={() => setShowHint((v) => !v)}
              aria-label="Search tips"
              type="button"
            >
              <HintIcon />
            </button>
          </div>

          {/* Search Hint */}
          {showHint && (
            <div className="bg-indigo-950/60 border border-indigo-700/30 rounded-lg px-4 py-3 text-xs text-gray-300 flex flex-col gap-2">
              <div className="font-semibold text-indigo-300 mb-0.5">
                💡 Search Tips
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1.5">
                <div>
                  <span className="text-gray-500">Single stat: </span>
                  <code className="bg-white/10 rounded px-1.5 py-0.5 text-indigo-200">
                    physical pierce
                  </code>
                </div>
                <div>
                  <span className="text-gray-500">Multiple stats: </span>
                  <code className="bg-white/10 rounded px-1.5 py-0.5 text-indigo-200">
                    physical pierce, critical rate
                  </code>
                </div>
                <div>
                  <span className="text-gray-500">By name: </span>
                  <code className="bg-white/10 rounded px-1.5 py-0.5 text-indigo-200">
                    name xtall
                  </code>
                </div>
                <div>
                  <span className="text-gray-500">By monster: </span>
                  <code className="bg-white/10 rounded px-1.5 py-0.5 text-indigo-200">
                    name monster
                  </code>
                </div>
                <div>
                  <span className="text-gray-500">By location: </span>
                  <code className="bg-white/10 rounded px-1.5 py-0.5 text-indigo-200">
                    name location
                  </code>
                </div>
                <div>
                  <span className="text-gray-500">By upgrade: </span>
                  <code className="bg-white/10 rounded px-1.5 py-0.5 text-indigo-200">
                    type any crysta name to see its upgrade path
                  </code>
                </div>
              </div>
              <div className="text-gray-500 text-[11px] mt-0.5">
                Multiple terms separated by{" "}
                <kbd className="bg-white/10 rounded px-1 text-gray-300">
                  comma
                </kbd>{" "}
                will match items that have{" "}
                <span className="text-indigo-300">ALL</span> the specified
                stats.
              </div>
            </div>
          )}

          {/* Tier 1 — Mode: pakai filteredCounts */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mr-1">
              Mode:
            </span>
            <ChipButton
              label="All"
              count={filteredCounts.all}
              active={activeMode === "all"}
              variant="all"
              onClick={() => handleSetMode("all")}
            />
            <ChipButton
              label="💎 Xtall"
              count={filteredCounts.xtall}
              active={activeMode === "xtall"}
              variant="xtall"
              onClick={() => handleSetMode("xtall")}
            />
            <ChipButton
              label="⚔️ Equip"
              count={filteredCounts.equip}
              active={activeMode === "equip"}
              variant="equip"
              onClick={() => handleSetMode("equip")}
            />
          </div>

          {/* Tier 2 — Xtall sub */}
          {activeMode === "xtall" && (
            <div className="w-full">
              <button
                type="button"
                onClick={() => setShowXtallSub((v) => !v)}
                className="flex items-center w-full text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1 cursor-pointer"
              >
                <span>Xtall filter</span>
                <span className="ml-auto">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    style={{
                      transform: showXtallSub
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </button>
              <div
                style={{
                  display: "grid",
                  gridTemplateRows: showXtallSub ? "1fr" : "0fr",
                  opacity: showXtallSub ? 1 : 0,
                  transition:
                    "grid-template-rows 0.2s ease, opacity 0.15s ease",
                }}
              >
                <div style={{ overflow: "hidden" }}>
                  <div className="flex flex-wrap items-center gap-2 pl-2 border-l-2 border-violet-700/40">
                    <ChipButtonInline
                      label="All"
                      count={filteredCounts.xtall}
                      active={activeXtall === "all"}
                      variant="sub-all"
                      onClick={() => handleSetXtall("all")}
                    />
                    {(
                      [
                        ["Normal Crysta", "normal", "Normal"],
                        ["Weapon Crysta", "weapon", "Weapon"],
                        ["Armor Crysta", "armor", "Armor"],
                        ["Additional Crysta", "additional", "Additional"],
                        ["Special Crysta", "special", "Special"],
                      ] as [XtallSubType, string, string][]
                    ).map(([t, cls, label]) => (
                      <ChipButtonInline
                        key={t}
                        label={label}
                        count={filteredCounts.xtallSub[t] ?? 0}
                        active={activeXtall === t}
                        variant={`sub-${cls}`}
                        onClick={() => handleSetXtall(t)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tier 2 — Equip sub */}
          {activeMode === "equip" && (
            <div className="w-full">
              <button
                type="button"
                onClick={() => setShowEquipSub((v) => !v)}
                className="flex items-center w-full text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1 cursor-pointer"
              >
                <span>Equip filter</span>
                <span className="ml-auto">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    style={{
                      transform: showEquipSub
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </button>
              <div
                style={{
                  display: "grid",
                  gridTemplateRows: showEquipSub ? "1fr" : "0fr",
                  opacity: showEquipSub ? 1 : 0,
                  transition:
                    "grid-template-rows 0.2s ease, opacity 0.15s ease",
                }}
              >
                <div style={{ overflow: "hidden" }}>
                  <div className="flex flex-wrap items-center gap-2 pl-2 border-l-2 border-amber-700/40">
                    <ChipButtonInline
                      label="All"
                      count={filteredCounts.equip}
                      active={activeEquip === "all"}
                      variant="sub-equip"
                      onClick={() => handleSetEquip("all")}
                    />
                    {EQUIP_TYPES.map((t) => (
                      <ChipButtonInline
                        key={t}
                        label={EQUIP_LABELS[t] ?? t}
                        count={filteredCounts.equipSub[t] ?? 0}
                        active={activeEquip === t}
                        variant="sub-equip"
                        onClick={() => handleSetEquip(t as EquipSubType)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Main ── */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Results bar: pakai filteredCounts.all */}
        <div className="flex items-center justify-between mb-4 gap-4">
          <div className="text-sm text-gray-400">
            Showing{" "}
            <span className="font-semibold text-gray-200">{totalVisible}</span>{" "}
            of{" "}
            <span className="font-semibold text-gray-200">
              {filteredCounts.all}
            </span>{" "}
            items
          </div>
          {isStatSearch ? (
            <div className="text-xs text-indigo-300 bg-indigo-900/30 border border-indigo-700/40 rounded-full px-3 py-1">
              ↓ Sorted by highest stat
            </div>
          ) : (
            <select
              className="text-sm bg-[#07111e] border border-white/10 rounded-lg px-3 py-1.5 text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
            >
              <option value="name">Sort: Name A–Z</option>
              <option value="name-desc">Sort: Name Z–A</option>
              <option value="type">Sort: Type</option>
              <option value="stats-desc">Sort: Most Stats</option>
              <option value="newest">Sort: Newest Added</option>
            </select>
          )}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
          {totalVisible === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-24 gap-2 text-center">
              <div className="text-4xl">🔍</div>
              <div className="font-semibold text-gray-300">No items found</div>
              <div className="text-sm text-gray-500">
                Try a different search or filter
              </div>
            </div>
          ) : (
            <>
              {/* Upgrade chains */}
              {chains.map((chain, ci) => (
                <div key={ci} className="col-span-full">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-3">
                    <ChainIcon />
                    {chains.length > 0
                      ? `Upgrade Xtall: ${chain[chain.length - 1]?.name ?? ""}`
                      : "Upgrade Xtall"}
                  </div>
                  <div className="flex flex-col items-center sm:flex-row sm:flex-wrap gap-3">
                    {chain.map((item, ii) => (
                      <React.Fragment key={`${ci}-${item._idx}-${ii}`}>
                        <div className="w-full sm:w-75">
                          <XtallCard item={item} />
                        </div>
                        {ii < chain.length - 1 && (
                          <div className="flex items-center justify-center text-indigo-400">
                            <span className="text-xs font-semibold sm:hidden">
                              ▼ Upgrade
                            </span>
                            <span className="text-xs font-semibold hidden sm:block">
                              ▶ Upgrade
                            </span>
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}

              {/* Section divider — Other Crystas */}
              {chains.length > 0 && nonChainXtall.length > 0 && (
                <div className="col-span-full flex items-center gap-3 my-2">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Other Crystas
                  </span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>
              )}

              {/* Flat items with inline Equipment divider */}
              {visibleFlat.map(({ type, d }, idx) => {
                const prevType = idx > 0 ? visibleFlat[idx - 1].type : null;
                const isFirstEquip = type === "equip" && prevType !== "equip";
                return (
                  <React.Fragment
                    key={type === "xtall" ? `x-${d._idx}` : `e-${d._idx}`}
                  >
                    {isFirstEquip &&
                      (chains.length > 0 || nonChainXtall.length > 0) && (
                        <div className="col-span-full flex items-center gap-3 my-2">
                          <div className="flex-1 h-px bg-white/10" />
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Equipment
                          </span>
                          <div className="flex-1 h-px bg-white/10" />
                        </div>
                      )}
                    {type === "xtall" ? (
                      <XtallCard item={d as XtallItem} />
                    ) : (
                      <EquipCard item={d as EquipItem} />
                    )}
                  </React.Fragment>
                );
              })}

              {/* Sentinel */}
              <div ref={sentinelRef} className="col-span-full h-px" />
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-[#07111e]/95 backdrop-blur-md border-t border-white/10 text-center text-white/80 text-xs py-2">
        <p>
          {"Source from "}
          <a
            href="https://coryn.club"
            target="_blank"
            rel="noreferrer"
            className="underline text-white"
          >
            Coryn Club
          </a>
          {" • Developed by "}
          <a
            href="https://github.com/Tomjerry12345"
            target="_blank"
            rel="noreferrer"
            className="underline text-white"
          >
            Ayanokoji Kyo
          </a>
          {" 🎮"}
        </p>
        <p className="text-[11px] mt-1 opacity-70">
          This site is not affiliated with Asobimo, Inc. Toram Online is a
          trademark of Asobimo, Inc.
        </p>
      </div>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────

function ChipButton({
  label,
  count,
  active,
  variant,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  variant: string;
  onClick: () => void;
}) {
  const styles = CHIP_VARIANTS[variant] ?? CHIP_VARIANTS["all"];
  return (
    <button
      className={`flex flex-col sm:flex-row sm:items-center items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-xl sm:rounded-full text-xs font-medium transition-all duration-150 cursor-pointer ${active ? styles.active : styles.base}`}
      onClick={onClick}
    >
      {label}
      <span
        className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold min-w-5 ${active ? "bg-white/20 text-white" : "bg-white/10 text-gray-400"}`}
      >
        {count}
      </span>
    </button>
  );
}

function ChipButtonInline({
  label,
  count,
  active,
  variant,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  variant: string;
  onClick: () => void;
}) {
  const styles = CHIP_VARIANTS[variant] ?? CHIP_VARIANTS["all"];
  return (
    <button
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer ${active ? styles.active : styles.base}`}
      onClick={onClick}
    >
      {label}
      <span
        className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold min-w-5 ${active ? "bg-white/20 text-white" : "bg-white/10 text-gray-400"}`}
      >
        {count}
      </span>
    </button>
  );
}

function LogoSvg() {
  return (
    <svg className="w-7 h-7" viewBox="0 0 28 28" fill="none">
      <polygon
        points="14,2 26,10 26,20 14,26 2,20 2,10"
        fill="#1e1a3a"
        stroke="#9d93e0"
        strokeWidth="1.5"
      />
      <polygon
        points="14,6 22,11 22,19 14,22 6,19 6,11"
        fill="#7c6fcd"
        opacity=".25"
      />
      <line
        x1="14"
        y1="2"
        x2="14"
        y2="26"
        stroke="#9d93e0"
        strokeWidth=".8"
        opacity=".5"
      />
      <line
        x1="2"
        y1="10"
        x2="26"
        y2="20"
        stroke="#9d93e0"
        strokeWidth=".8"
        opacity=".5"
      />
      <line
        x1="26"
        y1="10"
        x2="2"
        y2="20"
        stroke="#9d93e0"
        strokeWidth=".8"
        opacity=".5"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

function ChainIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function HintIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
