import type { Metadata } from "next";
import ItemFilteringClient from "@/components/item-searching-smart/ItemSearchingClient";
import { promises as fs } from "fs";
import path from "path";

export const metadata: Metadata = {
  title: "Item Searching Smart - Pelulu Tools",
  description: "",
  keywords: "",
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

export default async function ItemFilteringSmartPage() {
  const xtall: Record<string, unknown[]> = {};
  for (const key of XTALL_FILES) {
    xtall[key] = await readJson(path.join(DATA_DIR, "xtall", `${key}.json`));
  }

  const equip: Record<string, unknown[]> = {};
  for (const key of EQUIP_FILES) {
    equip[key] = await readJson(path.join(DATA_DIR, "equip", `${key}.json`));
  }

  return <ItemFilteringClient initialXtall={xtall} initialEquip={equip} />;
}
