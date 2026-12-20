import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { revalidatePath } from "next/cache";

const DATA_DIR = path.join(process.cwd(), "data", "item-searching-smart");

type ItemRecord = {
  name?: string;
  date_adding?: string;
  [key: string]: unknown;
};

function guardDevOnly() {
  // Hanya aktif saat `npm run dev`. Di production endpoint ini dianggap tidak ada.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return null;
}

// Cari item: pakai index dari UI bila namanya masih cocok (nama kembar itu normal),
// kalau tidak cocok berarti file berubah sejak daftar dimuat -> "stale".
// Tanpa index, jatuh ke pencarian nama (item pertama yang cocok).
function locateRecord(
  records: ItemRecord[],
  name: string,
  index?: number,
): number | "stale" {
  const target = name.toLowerCase();
  if (typeof index === "number" && index >= 0) {
    return records[index]?.name?.toLowerCase() === target ? index : "stale";
  }
  return records.findIndex((d) => d.name?.toLowerCase() === target);
}

function staleResponse() {
  return NextResponse.json(
    { error: "Data sudah berubah, muat ulang daftar lalu coba lagi" },
    { status: 409 },
  );
}

function resolveFilePath(
  category: "xtall" | "equip",
  fileKey: string,
): string | null {
  const safe = fileKey.replace(/[^a-z0-9_]/gi, "");
  if (!safe) return null;
  const subDir = category === "xtall" ? "xtall" : "equip";
  return path.join(DATA_DIR, subDir, `${safe}.json`);
}

async function readJson(filePath: string): Promise<ItemRecord[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeJson(filePath: string, data: ItemRecord[]): Promise<void> {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET(req: NextRequest) {
  const guard = guardDevOnly();
  if (guard) return guard;

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") as "xtall" | "equip" | null;
  const fileKey = searchParams.get("file");

  if (!category || !fileKey) {
    return NextResponse.json(
      { error: "Parameter category dan file diperlukan" },
      { status: 400 },
    );
  }

  const filePath = resolveFilePath(category, fileKey);
  if (!filePath) {
    return NextResponse.json({ error: "File tidak valid" }, { status: 400 });
  }

  const data = await readJson(filePath);
  return NextResponse.json({ data, count: data.length });
}

export async function POST(req: NextRequest) {
  const guard = guardDevOnly();
  if (guard) return guard;

  let body: { category: "xtall" | "equip"; file: string; item: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid" },
      { status: 400 },
    );
  }

  const { category, file: fileKey, item } = body;
  if (!category || !fileKey || !item) {
    return NextResponse.json(
      { error: "category, file, dan item diperlukan" },
      { status: 400 },
    );
  }

  const filePath = resolveFilePath(category, fileKey);
  if (!filePath) {
    return NextResponse.json({ error: "File tidak valid" }, { status: 400 });
  }

  const data = await readJson(filePath);

  // const existing = data.find(
  //   (d) => d.name?.toLowerCase() === (item as ItemRecord).name?.toLowerCase(),
  // );
  // if (existing) {
  //   return NextResponse.json(
  //     { error: `Item dengan nama "${(item as ItemRecord).name}" sudah ada` },
  //     { status: 409 },
  //   );
  // }

  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  const dateAdding = `${dd}/${mm}/${yyyy} ${hh}:${min}`;

  const newItem: ItemRecord = { ...(item as object), date_adding: dateAdding };
  data.push(newItem);

  await writeJson(filePath, data);
  revalidatePath("/tools/item-searching-smart");

  return NextResponse.json(
    { success: true, message: "Item berhasil ditambahkan", item: newItem },
    { status: 201 },
  );
}

export async function DELETE(req: NextRequest) {
  const guard = guardDevOnly();
  if (guard) return guard;

  let body: {
    category: "xtall" | "equip";
    file: string;
    name: string;
    index?: number;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid" },
      { status: 400 },
    );
  }

  const { category, file: fileKey, name, index } = body;
  if (!category || !fileKey || !name) {
    return NextResponse.json(
      { error: "category, file, dan name diperlukan" },
      { status: 400 },
    );
  }

  const filePath = resolveFilePath(category, fileKey);
  if (!filePath) {
    return NextResponse.json({ error: "File tidak valid" }, { status: 400 });
  }

  const data = await readJson(filePath);

  const idx = locateRecord(data, name, index);
  if (idx === "stale") return staleResponse();
  if (idx === -1) {
    return NextResponse.json(
      { error: `Item "${name}" tidak ditemukan` },
      { status: 404 },
    );
  }

  // Hanya satu item yang dihapus: nama yang sama boleh muncul berkali-kali di satu file.
  data.splice(idx, 1);
  await writeJson(filePath, data);
  revalidatePath("/tools/item-searching-smart");

  return NextResponse.json({
    success: true,
    message: `Item "${name}" berhasil dihapus`,
    removed: 1,
  });
}

export async function PUT(req: NextRequest) {
  const guard = guardDevOnly();
  if (guard) return guard;

  let body: {
    category: "xtall" | "equip";
    file: string;
    originalName: string;
    index?: number;
    item: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid" },
      { status: 400 },
    );
  }

  const { category, file: fileKey, originalName, item, index } = body;
  if (!category || !fileKey || !originalName || !item) {
    return NextResponse.json(
      { error: "category, file, originalName, dan item diperlukan" },
      { status: 400 },
    );
  }

  const filePath = resolveFilePath(category, fileKey);
  if (!filePath) {
    return NextResponse.json({ error: "File tidak valid" }, { status: 400 });
  }

  const records = await readJson(filePath);
  const idx = locateRecord(records, originalName, index);
  if (idx === "stale") return staleResponse();

  if (idx === -1) {
    return NextResponse.json(
      { error: `Item "${originalName}" tidak ditemukan` },
      { status: 404 },
    );
  }

  const oldItem = records[idx];
  const updatedItem: ItemRecord = {
    ...(item as object),
    ...(oldItem.date_adding ? { date_adding: oldItem.date_adding } : {}),
  };
  records[idx] = updatedItem;

  await writeJson(filePath, records);
  revalidatePath("/tools/item-searching-smart");

  return NextResponse.json({
    success: true,
    message: `Item "${originalName}" berhasil diupdate`,
    item: records[idx],
  });
}
