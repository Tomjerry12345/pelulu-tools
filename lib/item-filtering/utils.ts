import type { StatEntry, XtallItem, ParsedStats } from "./types";

// ─── Type Helpers ──────────────────────────────────────────────────────────

export function typeClass(type: string): string {
  return (
    (
      {
        "Normal Crysta": "normal",
        "Weapon Crysta": "weapon",
        "Armor Crysta": "armor",
        "Additional Crysta": "additional",
        "Special Crysta": "special",
      } as Record<string, string>
    )[type] ?? "normal"
  );
}

export function typeIcon(type: string): string {
  return (
    (
      {
        "Normal Crysta": "💎",
        "Weapon Crysta": "⚔️",
        "Armor Crysta": "🛡️",
        "Additional Crysta": "🎩",
        "Special Crysta": "💍",
      } as Record<string, string>
    )[type] ?? "💎"
  );
}

export function equipIcon(t: string): string {
  const m: Record<string, string> = {
    "1h": "⚔️",
    "2h": "🗡️",
    bowgun: "🔫",
    bow: "🏹",
    knuckle: "👊",
    magic_device: "🔮",
    staff: "🪄",
    katana: "⛩️",
    halberd: "🪓",
    arrow: "➶",
    dagger: "🔪",
    shield: "🛡️",
    ninjutsu_scroll: "📜",
    armor: "🥋",
    additional: "🎩",
    special: "💍",
  };
  return m[t] ?? "📦";
}

// ─── Stat Parsing ──────────────────────────────────────────────────────────

export function parseStatGroups(stats: StatEntry[] = []): ParsedStats {
  const plain: StatEntry[] = [];
  const groups: { label: string; members: StatEntry[] }[] = [];
  let currentGroup: { label: string; members: StatEntry[] } | null = null;

  for (const s of stats) {
    const hasAmount = typeof s.amount === "number";
    if (!hasAmount) {
      currentGroup = { label: s.stat, members: [] };
      groups.push(currentGroup);
    } else if (currentGroup) {
      currentGroup.members.push(s);
    } else {
      plain.push(s);
    }
  }
  return { plain, groups };
}

export function sortPlain(plain: StatEntry[]): StatEntry[] {
  return [...plain].sort((a, b) => {
    const aIsNeg = (a.amount ?? 0) < 0;
    const bIsNeg = (b.amount ?? 0) < 0;
    if (aIsNeg === bIsNeg) return 0;
    return aIsNeg ? 1 : -1;
  });
}

// ─── Upgrade Chain Logic ───────────────────────────────────────────────────

export function hasUpgradeLink(d: XtallItem): boolean {
  return (
    (d.usedFor?.upgradeInto?.length ?? 0) > 0 ||
    (d.usedFor?.upgradeFor?.length ?? 0) > 0
  );
}

export function splitIntoChains(
  matched: XtallItem[],
  nameIdx: Record<string, XtallItem>,
  activeXtall: string,
): XtallItem[][] {
  const parent: Record<string, string> = {};

  const getRoot = (k: string): string => {
    if (parent[k] === undefined) parent[k] = k;
    if (parent[k] !== k) parent[k] = getRoot(parent[k]);
    return parent[k];
  };

  const union = (a: string, b: string) => {
    parent[getRoot(a)] = getRoot(b);
  };

  matched.forEach((d) => getRoot(d.name.toLowerCase()));
  matched.forEach((d) => {
    const key = d.name.toLowerCase();
    const uf = d.usedFor ?? {};
    (uf.upgradeInto ?? []).forEach((u) => {
      getRoot(u.toLowerCase());
      union(key, u.toLowerCase());
    });
    (uf.upgradeFor ?? []).forEach((u) => {
      getRoot(u.toLowerCase());
      union(key, u.toLowerCase());
    });
  });

  const groups: Record<string, Set<string>> = {};
  matched.forEach((d) => {
    const root = getRoot(d.name.toLowerCase());
    if (!groups[root]) groups[root] = new Set();
    groups[root].add(d.name.toLowerCase());
  });

  const chains: XtallItem[][] = [];
  Object.values(groups).forEach((memberSet) => {
    const membersArr = [...memberSet]
      .map((k) => nameIdx[k])
      .filter(Boolean) as XtallItem[];
    const { items } = expandChain(membersArr, nameIdx);
    items.forEach((subChain) => {
      let filtered = subChain;
      if (activeXtall !== "all")
        filtered = subChain.filter((d) => d._source === activeXtall);
      if (filtered.length > 0) chains.push(filtered);
    });
  });

  return chains;
}

export function expandChain(
  members: XtallItem[],
  nameIdx: Record<string, XtallItem>,
): { items: XtallItem[][] } {
  const resultNames = new Set<string>();

  const collect = (nl: string) => {
    if (resultNames.has(nl)) return;
    resultNames.add(nl);
    const n = nameIdx[nl];
    n?.usedFor?.upgradeFor?.forEach((u) => collect(u.toLowerCase()));
    n?.usedFor?.upgradeInto?.forEach((u) => collect(u.toLowerCase()));
    Object.values(nameIdx).forEach((other) => {
      if (other.usedFor?.upgradeFor?.some((u) => u.toLowerCase() === nl)) {
        collect(other.name.toLowerCase());
      }
    });
  };

  members.forEach((d) => collect(d.name.toLowerCase()));

  const isResult = new Set<string>();
  resultNames.forEach((nl) => {
    const n = nameIdx[nl];
    n?.usedFor?.upgradeInto?.forEach((u) => isResult.add(u.toLowerCase()));
  });

  const roots = [...resultNames].filter((nl) => !isResult.has(nl));

  const allChains: XtallItem[][] = [];

  const traverse = (nl: string, currentChain: XtallItem[]) => {
    const n = nameIdx[nl];
    if (!n || !resultNames.has(nl)) return;

    const newChain = [...currentChain, n];
    const nexts = (n.usedFor?.upgradeInto ?? [])
      .map((u) => u.toLowerCase())
      .filter((u) => resultNames.has(u));

    if (nexts.length === 0) {
      allChains.push(newChain);
    } else {
      nexts.forEach((u) => traverse(u, newChain));
    }
  };

  roots.forEach((r) => traverse(r, []));

  if (allChains.length === 0) {
    const fallback: XtallItem[] = [];
    roots.forEach((r) => {
      const n = nameIdx[r];
      if (n) fallback.push(n);
    });
    allChains.push(fallback);
  }

  return { items: allChains };
}

// ─── Token Builder ─────────────────────────────────────────────────────────

export function buildXtallToken(d: XtallItem): string {
  return [
    d.name,
    d._source,
    d.event ?? "",
    d.specialNote ?? "",
    (d.stats ?? []).map((s) => s.stat + " " + (s.amount ?? "")).join(" "),
    (d.sources ?? [])
      .map((s) => (s.monster ?? "") + " " + (s.map ?? ""))
      .join(" "),
    ...(d.usedFor
      ? [
          ...(d.usedFor.upgradeInto ?? []),
          ...(d.usedFor.crafting ?? []),
          ...(d.usedFor.furniture ?? []),
        ]
      : []),
  ]
    .join(" ")
    .toLowerCase();
}

export function buildEquipToken(d: {
  name?: string;
  event?: string;
  _equipType?: string;
  stats?: StatEntry[];
  sources?: Array<{ monster?: string; map?: string }>;
}): string {
  return [
    d.name ?? "",
    d.event ?? "",
    d._equipType ?? "",
    (d.stats ?? []).map((s) => s.stat + " " + (s.amount ?? "")).join(" "),
    (d.sources ?? [])
      .map((s) => (s.monster ?? "") + " " + (s.map ?? ""))
      .join(" "),
  ]
    .join(" ")
    .toLowerCase();
}
