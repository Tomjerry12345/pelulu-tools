import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { revalidatePath } from "next/cache";

const MQ_FILE = path.join(
  process.cwd(),
  "data",
  "exp-calculator",
  "mqData.json",
);

// ─── Localhost guard ──────────────────────────────────────────────────────
function isLocalhost(req: NextRequest): boolean {
  const host = req.headers.get("host") ?? "";
  const hostname = host.split(":")[0];
  return (
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1"
  );
}

function guardLocalhost(req: NextRequest) {
  if (!isLocalhost(req)) {
    return NextResponse.json(
      { error: "Forbidden: hanya bisa diakses dari localhost" },
      { status: 403 },
    );
  }
  return null;
}

type MqEntry = { id: string; en: string; xp: number | "" };

async function readMq(): Promise<MqEntry[]> {
  const raw = await fs.readFile(MQ_FILE, "utf-8");
  return JSON.parse(raw);
}

async function writeMq(data: MqEntry[]): Promise<void> {
  await fs.writeFile(MQ_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// ─── GET: list semua MQ data ───────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const guard = guardLocalhost(req);
  if (guard) return guard;

  const data = await readMq();
  return NextResponse.json({ data, count: data.length });
}

// ─── POST: tambah MQ entry baru ───────────────────────────────────────────
// Body: { entry: MqEntry, afterId?: string }
// afterId: id entry yang akan jadi posisi insert (insert setelah entry ini)
// Kalau afterId tidak diisi, append di akhir chapter terakhir
export async function POST(req: NextRequest) {
  const guard = guardLocalhost(req);
  if (guard) return guard;

  let body: { entry: MqEntry; afterId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid" },
      { status: 400 },
    );
  }

  const { entry, afterId } = body;
  if (!entry?.id?.trim() || !entry?.en?.trim()) {
    return NextResponse.json(
      { error: "Field id (ID) dan en (English) wajib diisi" },
      { status: 400 },
    );
  }
  if (entry.xp !== "" && (typeof entry.xp !== "number" || isNaN(entry.xp))) {
    return NextResponse.json(
      { error: "XP harus berupa angka atau kosong (untuk chapter header)" },
      { status: 400 },
    );
  }

  const data = await readMq();

  // Cek duplikat
  const dup = data.find(
    (d) => d.id.toLowerCase() === entry.id.trim().toLowerCase(),
  );
  if (dup) {
    return NextResponse.json(
      { error: `Entry "${entry.id}" sudah ada` },
      { status: 409 },
    );
  }

  const newEntry: MqEntry = {
    id: entry.id.trim(),
    en: entry.en.trim(),
    xp: entry.xp,
  };

  if (afterId) {
    const idx = data.findIndex((d) => d.id === afterId);
    if (idx === -1) {
      return NextResponse.json(
        { error: `Entry afterId "${afterId}" tidak ditemukan` },
        { status: 404 },
      );
    }
    data.splice(idx + 1, 0, newEntry);
  } else {
    data.push(newEntry);
  }

  await writeMq(data);
  revalidatePath("/tools/exp-calculator");

  return NextResponse.json(
    {
      success: true,
      message: "MQ entry berhasil ditambahkan",
      entry: newEntry,
    },
    { status: 201 },
  );
}

// ─── PUT: update MQ entry berdasarkan id ─────────────────────────────────
// Body: { originalId: string, entry: MqEntry }
export async function PUT(req: NextRequest) {
  const guard = guardLocalhost(req);
  if (guard) return guard;

  let body: { originalId: string; entry: MqEntry };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid" },
      { status: 400 },
    );
  }

  const { originalId, entry } = body;
  if (!originalId || !entry?.id?.trim() || !entry?.en?.trim()) {
    return NextResponse.json(
      { error: "originalId, id, dan en wajib diisi" },
      { status: 400 },
    );
  }

  const data = await readMq();
  const idx = data.findIndex((d) => d.id === originalId);
  if (idx === -1) {
    return NextResponse.json(
      { error: `Entry "${originalId}" tidak ditemukan` },
      { status: 404 },
    );
  }

  data[idx] = { id: entry.id.trim(), en: entry.en.trim(), xp: entry.xp };
  await writeMq(data);
  revalidatePath("/tools/exp-calculator");

  return NextResponse.json({
    success: true,
    message: `MQ entry "${originalId}" berhasil diupdate`,
    entry: data[idx],
  });
}

// ─── DELETE: hapus MQ entry berdasarkan id ───────────────────────────────
// Body: { id: string }
export async function DELETE(req: NextRequest) {
  const guard = guardLocalhost(req);
  if (guard) return guard;

  let body: { id: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid" },
      { status: 400 },
    );
  }

  const { id } = body;
  if (!id) {
    return NextResponse.json({ error: "id wajib diisi" }, { status: 400 });
  }

  const data = await readMq();
  const before = data.length;
  const filtered = data.filter((d) => d.id !== id);

  if (filtered.length === before) {
    return NextResponse.json(
      { error: `Entry "${id}" tidak ditemukan` },
      { status: 404 },
    );
  }

  await writeMq(filtered);
  revalidatePath("/tools/exp-calculator");

  return NextResponse.json({
    success: true,
    message: `MQ entry "${id}" berhasil dihapus`,
  });
}
