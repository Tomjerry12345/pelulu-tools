import type { Metadata } from "next";
import ItemFilteringClient from "@/components/item-searching-smart/ItemSearchingClient";
import { promises as fs } from "fs";
import path from "path";
import { unstable_cache } from "next/cache";

export const metadata: Metadata = {
  title: "Item Searching Smart - Pelulu Tools",
  description:
    "Search and filter Toram Online equipment and crystas by stats, item type, and more.",
  keywords:
    "toram online, item search, equipment, xtall, crysta, toram tools, stat filter",
};

const DATA_DIR = path.join(process.cwd(), "data", "item-searching-smart");
const XTALL_FILES = ["normal", "weapon", "armor", "additional", "special"];
const EQUIP_FILES = [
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

async function readJson(filePath: string): Promise<unknown[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// ─── Cache per-file (masing-masing < 2MB) ─────────────────────────────────
function makeCachedReader(subDir: string, key: string) {
  return unstable_cache(
    () => readJson(path.join(DATA_DIR, subDir, `${key}.json`)),
    [`item-data-${subDir}-${key}`],
    { revalidate: 3600, tags: [`item-data-${subDir}-${key}`] },
  );
}

const xtallReaders = Object.fromEntries(
  XTALL_FILES.map((key) => [key, makeCachedReader("xtall", key)]),
);
const equipReaders = Object.fromEntries(
  EQUIP_FILES.map((key) => [key, makeCachedReader("equip", key)]),
);

export default async function ItemFilteringSmartPage() {
  // ─── Fix 1: Baca semua file parallel ──────────────────────────────────
  const [xtallResults, equipResults] = await Promise.all([
    Promise.all(
      XTALL_FILES.map((key) =>
        xtallReaders[key]().then((data) => [key, data] as const),
      ),
    ),
    Promise.all(
      EQUIP_FILES.map((key) =>
        equipReaders[key]().then((data) => [key, data] as const),
      ),
    ),
  ]);

  return (
    <ItemFilteringClient
      initialXtall={Object.fromEntries(xtallResults)}
      initialEquip={Object.fromEntries(equipResults)}
    />
  );
}
