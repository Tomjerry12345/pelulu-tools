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

function guardLocalhost(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const hostname = host.split(":")[0];
  const isLocal =
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  if (!isLocal) {
    return NextResponse.json(
      { error: "Forbidden: hanya bisa diakses dari localhost" },
      { status: 403 },
    );
  }
  return null;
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
  const guard = guardLocalhost(req);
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
  const guard = guardLocalhost(req);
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
  const guard = guardLocalhost(req);
  if (guard) return guard;

  let body: {
    category: "xtall" | "equip";
    file: string;
    name: string;
    index: number;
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
  if (index !== undefined && index >= 0 && index < data.length) {
    data.splice(index, 1);
  } else {
    // fallback ke nama
    const idx = data.findIndex(
      (d) => d.name?.toLowerCase() === name.toLowerCase(),
    );
    if (idx === -1)
      return NextResponse.json(
        { error: `Item "${name}" tidak ditemukan` },
        { status: 404 },
      );
    data.splice(idx, 1);
  }

  const before = data.length;
  const filtered = data.filter(
    (d) => d.name?.toLowerCase() !== name.toLowerCase(),
  );

  // if (filtered.length === before) {
  //   return NextResponse.json(
  //     { error: `Item "${name}" tidak ditemukan` },
  //     { status: 404 },
  //   );
  // }

  await writeJson(filePath, filtered);
  revalidatePath("/tools/item-searching-smart");

  return NextResponse.json({
    success: true,
    message: `Item "${name}" berhasil dihapus`,
    removed: before - filtered.length,
  });
}

export async function PUT(req: NextRequest) {
  const guard = guardLocalhost(req);
  if (guard) return guard;

  let body: {
    category: "xtall" | "equip";
    file: string;
    originalName: string;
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

  const { category, file: fileKey, originalName, item } = body;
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
  const idx = records.findIndex(
    (d) => d.name?.toLowerCase() === originalName.toLowerCase(),
  );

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
