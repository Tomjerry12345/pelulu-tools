// ─── Types ─────────────────────────────────────────────────────────────────

export interface StatEntry {
  stat: string;
  amount?: number;
}

export interface SourceEntry {
  monster?: string;
  map?: string;
  name?: string;
  location?: string;
}

export interface UsedFor {
  upgradeInto?: string[];
  upgradeFor?: string[];
  crafting?: string[];
  furniture?: string[];
}

export interface XtallItem {
  name: string;
  type?: string;
  event?: string;
  specialNote?: string;
  stats?: StatEntry[];
  sources?: SourceEntry[];
  usedFor?: UsedFor;
  date_adding?: string;
  // runtime-injected
  _source: string;
  _category: "xtall";
  _idx: number;
  _token: string;
}

export interface EquipItem {
  name: string;
  imageUrl?: string;
  event?: string;
  stats?: StatEntry[];
  sources?: SourceEntry[];
  date_adding?: string;
  // runtime-injected
  _equipType: string;
  _category: "equip";
  _idx: number;
  _token: string;
}

export type ActiveMode = "all" | "xtall" | "equip";
export type SortKey = "name" | "name-desc" | "type" | "stats-desc" | "newest";

export type XtallSubType =
  | "all"
  | "Normal Crysta"
  | "Weapon Crysta"
  | "Armor Crysta"
  | "Additional Crysta"
  | "Special Crysta";

export type EquipSubType =
  | "all"
  | "1h"
  | "2h"
  | "bowgun"
  | "bow"
  | "knuckle"
  | "magic_device"
  | "staff"
  | "katana"
  | "halberd"
  | "arrow"
  | "dagger"
  | "shield"
  | "ninjutsu_scroll"
  | "armor"
  | "additional"
  | "special";

export const EQUIP_TYPES: EquipSubType[] = [
  "1h",
  "2h",
  "bowgun",
  "bow",
  "knuckle",
  "magic_device",
  "staff",
  "katana",
  "halberd",
  "arrow",
  "dagger",
  "shield",
  "ninjutsu_scroll",
  "armor",
  "additional",
  "special",
];

export const XTALL_TYPES: XtallSubType[] = [
  "Normal Crysta",
  "Weapon Crysta",
  "Armor Crysta",
  "Additional Crysta",
  "Special Crysta",
];

export interface ParsedStats {
  plain: StatEntry[];
  groups: { label: string; members: StatEntry[] }[];
}

export interface Counts {
  all: number;
  xtall: number;
  equip: number;
  xtallSub: Record<string, number>;
  equipSub: Record<string, number>;
}
