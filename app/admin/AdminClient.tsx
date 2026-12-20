"use client";

import Link from "next/link";
import React, { useState, useEffect, useCallback } from "react";

// ─── Types ─────────────────────────────────────────────────────────────────
interface StatEntryForm {
  stat: string;
  amount: string;
}
interface StatEntry {
  stat: string;
  amount?: number;
}
interface SourceEntry {
  monster?: string;
  map?: string;
}
interface ItemData {
  name: string;
  type?: string;
  imageUrl?: string;
  stats?: StatEntry[];
  sources?: SourceEntry[];
  date_adding?: string;
  [key: string]: unknown;
}
interface MqEntry {
  id: string;
  en: string;
  xp: number | "";
}

type Category = "xtall" | "equip";
type MainTab = "items" | "mq";
type ItemTabMode = "add" | "delete" | "edit" | "view";
type MqTabMode = "add" | "edit" | "delete" | "view";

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
const XTALL_TYPES = [
  "Normal Crysta",
  "Weapon Crysta",
  "Armor Crysta",
  "Additional Crysta",
  "Special Crysta",
];

function fileToLabel(f: string) {
  return f.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Shared sub-components ────────────────────────────────────────────────
function StatFields({
  stats,
  onChange,
  suggestions = [],
}: {
  stats: StatEntryForm[];
  onChange: (s: StatEntryForm[]) => void;
  suggestions?: string[];
}) {
  const listId = "stat-suggestions";
  function update(i: number, key: keyof StatEntryForm, val: string) {
    const next = stats.map((s, idx) => (idx === i ? { ...s, [key]: val } : s));
    onChange(next);
  }
  return (
    <div className="space-y-2">
      <datalist id={listId}>
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <div className="flex items-center justify-between">
        <label className="text-xs text-[#7a9ab0] uppercase tracking-wider">
          Stats
        </label>
        <button
          type="button"
          onClick={() => onChange([...stats, { stat: "", amount: "" }])}
          className="text-xs px-2 py-0.5 rounded bg-[#1a3a52] text-[#5ba8d4] hover:bg-[#1e4a6a]"
        >
          + Add Stat
        </button>
      </div>
      {stats.map((s, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input
            className="flex-1 px-2 py-1 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
            placeholder="Stat name"
            value={s.stat}
            list={listId}
            onChange={(e) => update(i, "stat", e.target.value)}
          />
          <input
            className="w-20 px-2 py-1 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
            placeholder="Value"
            type="number"
            value={s.amount}
            onChange={(e) => update(i, "amount", e.target.value)}
          />
          <button
            type="button"
            onClick={() => onChange(stats.filter((_, idx) => idx !== i))}
            className="text-red-400 hover:text-red-300 text-sm px-1"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

function SourceFields({
  sources,
  onChange,
  monsterSuggestions = [],
  mapSuggestions = [],
}: {
  sources: SourceEntry[];
  onChange: (s: SourceEntry[]) => void;
  monsterSuggestions?: string[];
  mapSuggestions?: string[];
}) {
  function update(i: number, key: keyof SourceEntry, val: string) {
    const next = sources.map((s, idx) =>
      idx === i ? { ...s, [key]: val } : s,
    );
    onChange(next);
  }
  return (
    <div className="space-y-2">
      <datalist id="monster-suggestions">
        {monsterSuggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <datalist id="map-suggestions">
        {mapSuggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <div className="flex items-center justify-between">
        <label className="text-xs text-[#7a9ab0] uppercase tracking-wider">
          Sources
        </label>
        <button
          type="button"
          onClick={() => onChange([...sources, { monster: "", map: "" }])}
          className="text-xs px-2 py-0.5 rounded bg-[#1a3a52] text-[#5ba8d4] hover:bg-[#1e4a6a]"
        >
          + Add Source
        </button>
      </div>
      {sources.map((s, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input
            className="flex-1 px-2 py-1 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
            placeholder="Monster / NPC"
            value={s.monster ?? ""}
            list="monster-suggestions"
            onChange={(e) => update(i, "monster", e.target.value)}
          />
          <input
            className="flex-1 px-2 py-1 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
            placeholder="Map / Location"
            value={s.map ?? ""}
            list="map-suggestions"
            onChange={(e) => update(i, "map", e.target.value)}
          />
          <button
            type="button"
            onClick={() => onChange(sources.filter((_, idx) => idx !== i))}
            className="text-red-400 hover:text-red-300 text-sm px-1"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── MQ Panel ─────────────────────────────────────────────────────────────
function MqPanel() {
  const [tab, setTab] = useState<MqTabMode>("add");
  const [mqList, setMqList] = useState<MqEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );
  const [search, setSearch] = useState("");

  const [addId, setAddId] = useState("");
  const [addEn, setAddEn] = useState("");
  const [addXp, setAddXp] = useState("");
  const [addIsChapter, setAddIsChapter] = useState(false);
  const [addAfterId, setAddAfterId] = useState("");

  const [editTarget, setEditTarget] = useState<MqEntry | null>(null);
  const [editId, setEditId] = useState("");
  const [editEn, setEditEn] = useState("");
  const [editXp, setEditXp] = useState("");
  const [editIsChapter, setEditIsChapter] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadMq = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/mq");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMqList(json.data);
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMq();
  }, [loadMq]);

  function buildLabels(data: MqEntry[]): Map<string, string> {
    const map = new Map<string, string>();
    let ch = 0,
      ep = 0;
    data.forEach((d) => {
      if (d.xp === "") {
        ch++;
        ep = 0;
        map.set(d.id, `Bab ${ch}`);
      } else {
        ep++;
        map.set(d.id, `Bab ${ch}.${ep}`);
      }
    });
    return map;
  }
  const labels = buildLabels(mqList);

  const filtered = mqList.filter(
    (d) =>
      d.id.toLowerCase().includes(search.toLowerCase()) ||
      d.en.toLowerCase().includes(search.toLowerCase()),
  );

  function resetAdd() {
    setAddId("");
    setAddEn("");
    setAddXp("");
    setAddIsChapter(false);
    setAddAfterId("");
    setMsg(null);
  }

  async function handleAdd() {
    if (!addId.trim() || !addEn.trim()) {
      setMsg({ type: "err", text: "ID dan English name wajib diisi" });
      return;
    }
    if (!addIsChapter && (!addXp || isNaN(Number(addXp)))) {
      setMsg({ type: "err", text: "XP harus berupa angka" });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const entry: MqEntry = {
        id: addId.trim(),
        en: addEn.trim(),
        xp: addIsChapter ? "" : Number(addXp),
      };
      const res = await fetch("/api/admin/mq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entry, afterId: addAfterId || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg({ type: "ok", text: json.message });
      resetAdd();
      loadMq();
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }

  function startEdit(entry: MqEntry) {
    setEditTarget(entry);
    setEditId(entry.id);
    setEditEn(entry.en);
    setEditIsChapter(entry.xp === "");
    setEditXp(entry.xp === "" ? "" : String(entry.xp));
    setMsg(null);
  }

  async function handleEdit() {
    if (!editId.trim() || !editEn.trim()) {
      setMsg({ type: "err", text: "ID dan English name wajib diisi" });
      return;
    }
    if (!editIsChapter && (!editXp || isNaN(Number(editXp)))) {
      setMsg({ type: "err", text: "XP harus berupa angka" });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const entry: MqEntry = {
        id: editId.trim(),
        en: editEn.trim(),
        xp: editIsChapter ? "" : Number(editXp),
      };
      const res = await fetch("/api/admin/mq", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalId: editTarget!.id, entry }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg({ type: "ok", text: json.message });
      setEditTarget(null);
      loadMq();
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) {
      setMsg({ type: "err", text: "Pilih entry yang akan dihapus" });
      return;
    }
    if (!confirmDelete) {
      setMsg({ type: "err", text: "Centang konfirmasi terlebih dahulu" });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/mq", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteTarget }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg({ type: "ok", text: json.message });
      setDeleteTarget("");
      setConfirmDelete(false);
      loadMq();
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }

  const tabCls = (t: MqTabMode) =>
    `px-4 py-2 text-sm font-medium rounded-t transition-colors ${
      tab === t
        ? "bg-[#0d1e2e] text-[#5ba8d4] border-b-2 border-[#5ba8d4]"
        : "text-[#7a9ab0] hover:text-[#c8dde8]"
    }`;

  const questEntries = mqList.filter((d) => d.xp !== "");

  return (
    <div>
      <div className="flex gap-1 border-b border-[#1a3a52] mb-0">
        {(["add", "edit", "delete", "view"] as MqTabMode[]).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setMsg(null);
              setEditTarget(null);
            }}
            className={tabCls(t)}
          >
            {t === "add"
              ? "➕ Tambah"
              : t === "edit"
                ? "✏️ Edit"
                : t === "delete"
                  ? "🗑️ Hapus"
                  : "📋 Lihat Data"}
          </button>
        ))}
      </div>

      <div className="bg-[#0a1929] border border-[#1a3a52] border-t-0 rounded-b-xl p-5">
        {msg && (
          <div
            className={`mb-4 px-4 py-2.5 rounded-lg text-sm ${
              msg.type === "ok"
                ? "bg-green-900/30 text-green-400 border border-green-800/50"
                : "bg-red-900/30 text-red-400 border border-red-800/50"
            }`}
          >
            {msg.type === "ok" ? "✓ " : "✗ "}
            {msg.text}
          </div>
        )}

        {tab === "add" && (
          <div className="space-y-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={addIsChapter}
                onChange={(e) => setAddIsChapter(e.target.checked)}
                className="accent-[#5ba8d4]"
              />
              <span className="text-sm text-[#c8dde8]">
                Ini adalah Chapter Header (tanpa XP)
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                  Nama ID (Indonesia) *
                </label>
                <input
                  className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                  placeholder={addIsChapter ? "Bab 17" : "Nama quest..."}
                  value={addId}
                  onChange={(e) => setAddId(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                  Nama EN (English) *
                </label>
                <input
                  className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                  placeholder={
                    addIsChapter ? "Chapter 17" : "Quest name in English..."
                  }
                  value={addEn}
                  onChange={(e) => setAddEn(e.target.value)}
                />
              </div>
            </div>
            {!addIsChapter && (
              <div>
                <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                  XP *
                </label>
                <input
                  className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                  placeholder="Contoh: 300000000"
                  type="number"
                  value={addXp}
                  onChange={(e) => setAddXp(e.target.value)}
                />
              </div>
            )}
            <div>
              <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                Posisi: Insert setelah entry...{" "}
                <span className="normal-case text-[#3a5a72]">
                  (kosongkan = append di akhir)
                </span>
              </label>
              <select
                className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
                value={addAfterId}
                onChange={(e) => setAddAfterId(e.target.value)}
              >
                <option value="">— Append di paling akhir —</option>
                {mqList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {labels.get(d.id)} — {d.id}
                    {d.xp !== ""
                      ? ` (${Number(d.xp).toLocaleString("id-ID")} XP)`
                      : " [Chapter]"}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleAdd}
                disabled={loading}
                className="px-5 py-2 rounded bg-[#5ba8d4] text-[#07111e] font-semibold text-sm hover:bg-[#7bc0e4] disabled:opacity-50"
              >
                {loading ? "Menyimpan..." : "Simpan Entry"}
              </button>
              <button
                onClick={resetAdd}
                className="px-4 py-2 rounded bg-[#0d1e2e] text-[#7a9ab0] text-sm border border-[#1a3a52] hover:border-[#5ba8d4]"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {tab === "edit" && (
          <div className="space-y-4">
            {!editTarget ? (
              <>
                <input
                  className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
                  placeholder="🔍 Cari quest..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
                  {loading ? (
                    <p className="text-[#7a9ab0] text-sm text-center py-4">
                      Memuat...
                    </p>
                  ) : (
                    filtered.map((d) => (
                      <div
                        key={d.id}
                        onClick={() => startEdit(d)}
                        className={`flex items-center justify-between px-3 py-2 rounded border cursor-pointer ${
                          d.xp === ""
                            ? "bg-[#1a2e42] border-[#2a4a62] text-[#5ba8d4]"
                            : "bg-[#0d1e2e] border-[#1a3a52] text-[#c8dde8] hover:border-[#5ba8d4]"
                        }`}
                      >
                        <div>
                          <span className="text-xs text-[#3a5a72] mr-2">
                            {labels.get(d.id)}
                          </span>
                          <span className="text-sm">{d.id}</span>
                        </div>
                        <span className="text-xs text-[#5ba8d4]">Edit →</span>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-[#7a9ab0]">Mengedit:</span>
                  <span className="text-sm text-[#5ba8d4] font-medium">
                    {editTarget.id}
                  </span>
                  <button
                    onClick={() => {
                      setEditTarget(null);
                      setMsg(null);
                    }}
                    className="ml-auto text-xs text-[#7a9ab0] hover:text-[#c8dde8]"
                  >
                    ← Kembali
                  </button>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editIsChapter}
                    onChange={(e) => setEditIsChapter(e.target.checked)}
                    className="accent-[#5ba8d4]"
                  />
                  <span className="text-sm text-[#c8dde8]">
                    Chapter Header (tanpa XP)
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                      Nama ID *
                    </label>
                    <input
                      className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                      value={editId}
                      onChange={(e) => setEditId(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                      Nama EN *
                    </label>
                    <input
                      className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                      value={editEn}
                      onChange={(e) => setEditEn(e.target.value)}
                    />
                  </div>
                </div>
                {!editIsChapter && (
                  <div>
                    <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                      XP *
                    </label>
                    <input
                      className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                      type="number"
                      value={editXp}
                      onChange={(e) => setEditXp(e.target.value)}
                    />
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleEdit}
                    disabled={loading}
                    className="px-5 py-2 rounded bg-[#5ba8d4] text-[#07111e] font-semibold text-sm hover:bg-[#7bc0e4] disabled:opacity-50"
                  >
                    {loading ? "Menyimpan..." : "Update Entry"}
                  </button>
                  <button
                    onClick={() => {
                      setEditTarget(null);
                      setMsg(null);
                    }}
                    className="px-4 py-2 rounded bg-[#0d1e2e] text-[#7a9ab0] text-sm border border-[#1a3a52] hover:border-[#5ba8d4]"
                  >
                    Batal
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "delete" && (
          <div className="space-y-4">
            <input
              className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
              placeholder="🔍 Cari quest..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
              {loading ? (
                <p className="text-[#7a9ab0] text-sm text-center py-4">
                  Memuat...
                </p>
              ) : (
                filtered.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => {
                      setDeleteTarget(d.id);
                      setConfirmDelete(false);
                      setMsg(null);
                    }}
                    className={`flex items-center justify-between px-3 py-2 rounded border cursor-pointer transition-colors ${
                      deleteTarget === d.id
                        ? "bg-red-900/20 border-red-700/50 text-red-300"
                        : d.xp === ""
                          ? "bg-[#1a2e42] border-[#2a4a62] text-[#5ba8d4]"
                          : "bg-[#0d1e2e] border-[#1a3a52] text-[#c8dde8] hover:border-red-700/50"
                    }`}
                  >
                    <div>
                      <span className="text-xs text-[#3a5a72] mr-2">
                        {labels.get(d.id)}
                      </span>
                      <span className="text-sm">{d.id}</span>
                    </div>
                    {d.xp !== "" && (
                      <span className="text-xs text-[#7a9ab0]">
                        {Number(d.xp).toLocaleString("id-ID")} XP
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
            {deleteTarget && (
              <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-4 space-y-3">
                <p className="text-red-300 text-sm">
                  Hapus entry: {deleteTarget}?
                </p>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmDelete}
                    onChange={(e) => setConfirmDelete(e.target.checked)}
                    className="accent-red-500"
                  />
                  <span className="text-sm text-[#c8dde8]">
                    Ya, saya yakin ingin menghapus entry ini
                  </span>
                </label>
                <button
                  onClick={handleDelete}
                  disabled={loading || !confirmDelete}
                  className="px-5 py-2 rounded bg-red-700 text-white font-semibold text-sm hover:bg-red-600 disabled:opacity-40"
                >
                  {loading ? "Menghapus..." : "Hapus Entry"}
                </button>
              </div>
            )}
          </div>
        )}

        {tab === "view" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#7a9ab0]">
                Total:{" "}
                <span className="text-[#5ba8d4] font-medium">
                  {mqList.length}
                </span>{" "}
                entries
                <span className="ml-2 text-[#3a5a72]">
                  ({questEntries.length} quest,{" "}
                  {mqList.length - questEntries.length} chapter header)
                </span>
              </span>
              <button
                onClick={loadMq}
                className="text-xs px-3 py-1 rounded border border-[#1a3a52] text-[#7a9ab0] hover:text-[#5ba8d4] hover:border-[#5ba8d4]"
              >
                ↻ Refresh
              </button>
            </div>
            <input
              className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
              placeholder="🔍 Cari..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {loading ? (
              <p className="text-[#7a9ab0] text-sm text-center py-4">
                Memuat...
              </p>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-1 pr-1">
                {filtered.map((d) => (
                  <div
                    key={d.id}
                    className={`px-4 py-2.5 rounded-lg border ${
                      d.xp === ""
                        ? "bg-[#1a2e42] border-[#2a4a62]"
                        : "bg-[#0d1e2e] border-[#1a3a52]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-[#3a5a72] mr-2">
                          {labels.get(d.id)}
                        </span>
                        {d.xp === "" ? (
                          <span className="font-bold text-[#5ba8d4]">
                            {d.id}
                          </span>
                        ) : (
                          <span className="text-[#c8dde8] text-sm">{d.id}</span>
                        )}
                      </div>
                      {d.xp !== "" && (
                        <span className="text-xs bg-[#1a3a52] text-[#7bc0e4] px-2 py-0.5 rounded">
                          {Number(d.xp).toLocaleString("id-ID")} XP
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#7a9ab0] mt-0.5">{d.en}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Items Panel ───────────────────────────────────────────────────────────
function ItemsPanel() {
  const [tab, setTab] = useState<ItemTabMode>("add");
  const [category, setCategory] = useState<Category>("xtall");
  const [fileKey, setFileKey] = useState("normal");
  const [items, setItems] = useState<ItemData[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Partial<ItemData>>({});
  const [formStats, setFormStats] = useState<StatEntryForm[]>([]);
  const [formSources, setFormSources] = useState<SourceEntry[]>([]);
  const [editOriginalName, setEditOriginalName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // ── Autocomplete suggestions ──
  const [uniqueStats, setUniqueStats] = useState<string[]>([]);
  const [uniqueMonsters, setUniqueMonsters] = useState<string[]>([]);
  const [uniqueMaps, setUniqueMaps] = useState<string[]>([]);
  const [editOriginalIndex, setEditOriginalIndex] = useState<number>(-1);
  const [deleteTargetIndex, setDeleteTargetIndex] = useState<number>(-1);

  const fileOptions = category === "xtall" ? XTALL_FILES : EQUIP_FILES;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFileKey(category === "xtall" ? "normal" : "1h");
  }, [category]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(
        `/api/admin/items?category=${category}&file=${fileKey}`,
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setItems(json.data);
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }, [category, fileKey]);

  // Fetch unique suggestions whenever category/file changes
  // Ganti fungsi fetchUniques di dalam useEffect
  useEffect(() => {
    async function fetchUniques() {
      try {
        const allFiles = category === "xtall" ? XTALL_FILES : EQUIP_FILES;

        // Fetch semua file secara paralel
        const results = await Promise.all(
          allFiles.map((f) =>
            fetch(`/api/admin/items?category=${category}&file=${f}`)
              .then((r) => r.json())
              .catch(() => ({ data: [] })),
          ),
        );

        const stats = new Set<string>();
        const monsters = new Set<string>();
        const maps = new Set<string>();

        results.forEach(({ data }) => {
          (data as ItemData[])?.forEach((item) => {
            item.stats?.forEach((s) => {
              if (s.stat) stats.add(s.stat);
            });
            item.sources?.forEach((s) => {
              if (s.monster) monsters.add(s.monster);
              if (s.map) maps.add(s.map);
            });
          });
        });

        setUniqueStats([...stats].sort());
        setUniqueMonsters([...monsters].sort());
        setUniqueMaps([...maps].sort());
      } catch {
        /* silent */
      }
    }
    fetchUniques();
  }, [category]); // ← hapus fileKey dari dependency

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (tab === "view" || tab === "delete" || tab === "edit") loadItems();
  }, [tab, category, fileKey, loadItems]);

  function resetForm() {
    setForm({});
    setFormStats([]);
    setFormSources([]);
    setEditOriginalName("");
    setEditOriginalIndex(-1);
    setMsg(null);
  }

  // Pilihan edit/hapus terikat ke file yang sedang dibuka: kosongkan saat pindah file,
  // supaya index lama tidak dipakai di file lain.
  function clearSelection() {
    setEditOriginalName("");
    setEditOriginalIndex(-1);
    setDeleteTarget("");
    setDeleteTargetIndex(-1);
    setConfirmDelete(false);
  }

  function startEdit(item: ItemData, index: number) {
    setEditOriginalIndex(index);
    setEditOriginalName(item.name);
    setForm({
      name: item.name,
      type: item.type ?? "",
      imageUrl: item.imageUrl ?? "",
    });
    setFormStats(
      item.stats
        ? item.stats.map((s) => ({
            stat: s.stat,
            amount: s.amount !== undefined ? String(s.amount) : "",
          }))
        : [],
    );
    setFormSources(item.sources ? [...item.sources] : []);
    setMsg(null);
  }

  async function handleAdd() {
    if (!form.name?.trim()) {
      setMsg({ type: "err", text: "Nama item wajib diisi" });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const item: Record<string, unknown> = { name: form.name.trim() };
      if (category === "xtall") {
        if (form.type) item.type = form.type;
      } else {
        if (form.imageUrl) item.imageUrl = form.imageUrl;
      }
      if (formStats.length > 0)
        item.stats = formStats
          .filter((s) => s.stat)
          .map((s) => ({
            stat: s.stat,
            amount: s.amount !== "" ? Number(s.amount) : 0,
          }));
      if (formSources.length > 0)
        item.sources = formSources.filter((s) => s.monster || s.map);
      const res = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, file: fileKey, item }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg({ type: "ok", text: json.message });
      resetForm();
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit() {
    if (!form.name?.trim()) {
      setMsg({ type: "err", text: "Nama item wajib diisi" });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const item: Record<string, unknown> = { name: form.name.trim() };
      if (category === "xtall") {
        if (form.type) item.type = form.type;
      } else {
        if (form.imageUrl) item.imageUrl = form.imageUrl;
      }
      if (formStats.length > 0)
        item.stats = formStats
          .filter((s) => s.stat)
          .map((s) => ({
            stat: s.stat,
            amount: s.amount !== "" ? Number(s.amount) : 0,
          }));
      if (formSources.length > 0)
        item.sources = formSources.filter((s) => s.monster || s.map);
      const res = await fetch("/api/admin/items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          file: fileKey,
          originalName: editOriginalName,
          index: editOriginalIndex,
          item,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg({ type: "ok", text: json.message });
      resetForm();
      loadItems();
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) {
      setMsg({ type: "err", text: "Pilih item yang akan dihapus" });
      return;
    }
    if (!confirmDelete) {
      setMsg({ type: "err", text: "Centang konfirmasi terlebih dahulu" });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          file: fileKey,
          name: deleteTarget,
          index: deleteTargetIndex,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg({ type: "ok", text: json.message });
      setDeleteTarget("");
      setDeleteTargetIndex(-1);
      setConfirmDelete(false);
      loadItems();
    } catch (e: unknown) {
      setMsg({ type: "err", text: String(e) });
    } finally {
      setLoading(false);
    }
  }

  const filteredItems = items.filter((it) =>
    it.name.toLowerCase().includes(search.toLowerCase()),
  );
  const tabCls = (t: ItemTabMode) =>
    `px-4 py-2 text-sm font-medium rounded-t transition-colors ${tab === t ? "bg-[#0d1e2e] text-[#5ba8d4] border-b-2 border-[#5ba8d4]" : "text-[#7a9ab0] hover:text-[#c8dde8]"}`;

  return (
    <div>
      {/* Category & File selector */}
      <div className="bg-[#0a1929] border border-[#1a3a52] rounded-xl p-4 mb-4 flex flex-wrap gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-[#7a9ab0] uppercase tracking-wider">
            Category
          </label>
          <div className="flex gap-2">
            {(["xtall", "equip"] as Category[]).map((c) => (
              <button
                key={c}
                onClick={() => {
                  clearSelection();
                  setCategory(c);
                }}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${category === c ? "bg-[#5ba8d4] text-[#07111e]" : "bg-[#0d1e2e] text-[#7a9ab0] border border-[#1a3a52] hover:border-[#5ba8d4]"}`}
              >
                {c === "xtall" ? "Crystal" : "Equipment"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-[#7a9ab0] uppercase tracking-wider">
            File
          </label>
          <select
            value={fileKey}
            onChange={(e) => {
              clearSelection();
              setFileKey(e.target.value);
            }}
            className="px-3 py-1.5 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
          >
            {fileOptions.map((f) => (
              <option key={f} value={f}>
                {fileToLabel(f)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-1 border-b border-[#1a3a52] mb-0">
        {(["add", "edit", "delete", "view"] as ItemTabMode[]).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setMsg(null);
            }}
            className={tabCls(t)}
          >
            {t === "add"
              ? "➕ Tambah"
              : t === "edit"
                ? "✏️ Edit"
                : t === "delete"
                  ? "🗑️ Hapus"
                  : "📋 Lihat Data"}
          </button>
        ))}
      </div>

      <div className="bg-[#0a1929] border border-[#1a3a52] border-t-0 rounded-b-xl p-5">
        {msg && (
          <div
            className={`mb-4 px-4 py-2.5 rounded-lg text-sm ${msg.type === "ok" ? "bg-green-900/30 text-green-400 border border-green-800/50" : "bg-red-900/30 text-red-400 border border-red-800/50"}`}
          >
            {msg.type === "ok" ? "✓ " : "✗ "}
            {msg.text}
          </div>
        )}

        {tab === "add" && (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                Nama Item *
              </label>
              <input
                className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                placeholder="Contoh: AGI+9"
                value={form.name ?? ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            {category === "xtall" && (
              <div>
                <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                  Type
                </label>
                <select
                  className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
                  value={form.type ?? ""}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="">-- Pilih Type --</option>
                  {XTALL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {category === "equip" && (
              <div>
                <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                  Image URL
                </label>
                <input
                  className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                  placeholder="https://..."
                  value={form.imageUrl ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                />
              </div>
            )}
            <StatFields
              stats={formStats}
              onChange={setFormStats}
              suggestions={uniqueStats}
            />
            <SourceFields
              sources={formSources}
              onChange={setFormSources}
              monsterSuggestions={uniqueMonsters}
              mapSuggestions={uniqueMaps}
            />
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleAdd}
                disabled={loading}
                className="px-5 py-2 rounded bg-[#5ba8d4] text-[#07111e] font-semibold text-sm hover:bg-[#7bc0e4] disabled:opacity-50"
              >
                {loading ? "Menyimpan..." : "Simpan Item"}
              </button>
              <button
                onClick={resetForm}
                className="px-4 py-2 rounded bg-[#0d1e2e] text-[#7a9ab0] text-sm border border-[#1a3a52] hover:border-[#5ba8d4]"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {tab === "edit" && (
          <div className="space-y-4">
            {!editOriginalName ? (
              <>
                <input
                  className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm mb-3"
                  placeholder="🔍 Cari item..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {loading ? (
                  <p className="text-[#7a9ab0] text-sm text-center py-4">
                    Memuat...
                  </p>
                ) : filteredItems.length === 0 ? (
                  <p className="text-[#7a9ab0] text-sm text-center py-4">
                    Tidak ada item
                  </p>
                ) : (
                  <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
                    {filteredItems.map((it, i) => (
                      <div
                        key={`${it.name}-${i}`}
                        onClick={() => startEdit(it, items.indexOf(it))}
                        className="flex items-center justify-between px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] hover:border-[#5ba8d4] cursor-pointer"
                      >
                        <div>
                          <span className="text-[#c8dde8] text-sm">
                            {it.name}
                          </span>
                          {it.type && (
                            <span className="ml-2 text-xs text-[#5ba8d4]">
                              {it.type}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#5ba8d4]">Edit →</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-[#7a9ab0]">Mengedit:</span>
                  <span className="text-sm text-[#5ba8d4] font-medium">
                    {editOriginalName}
                  </span>
                  <button
                    onClick={() => {
                      resetForm();
                      setSearch("");
                    }}
                    className="ml-auto text-xs text-[#7a9ab0] hover:text-[#c8dde8]"
                  >
                    ← Kembali
                  </button>
                </div>
                <div>
                  <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                    Nama Item *
                  </label>
                  <input
                    className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm focus:border-[#5ba8d4] outline-none"
                    value={form.name ?? ""}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                {category === "xtall" && (
                  <div>
                    <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                      Type
                    </label>
                    <select
                      className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
                      value={form.type ?? ""}
                      onChange={(e) =>
                        setForm({ ...form, type: e.target.value })
                      }
                    >
                      <option value="">-- Pilih Type --</option>
                      {XTALL_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {category === "equip" && (
                  <div>
                    <label className="text-xs text-[#7a9ab0] uppercase tracking-wider block mb-1">
                      Image URL
                    </label>
                    <input
                      className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
                      value={form.imageUrl ?? ""}
                      onChange={(e) =>
                        setForm({ ...form, imageUrl: e.target.value })
                      }
                    />
                  </div>
                )}
                <StatFields
                  stats={formStats}
                  onChange={setFormStats}
                  suggestions={uniqueStats}
                />
                <SourceFields
                  sources={formSources}
                  onChange={setFormSources}
                  monsterSuggestions={uniqueMonsters}
                  mapSuggestions={uniqueMaps}
                />
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleEdit}
                    disabled={loading}
                    className="px-5 py-2 rounded bg-[#5ba8d4] text-[#07111e] font-semibold text-sm hover:bg-[#7bc0e4] disabled:opacity-50"
                  >
                    {loading ? "Menyimpan..." : "Update Item"}
                  </button>
                  <button
                    onClick={() => {
                      resetForm();
                      setSearch("");
                    }}
                    className="px-4 py-2 rounded bg-[#0d1e2e] text-[#7a9ab0] text-sm border border-[#1a3a52] hover:border-[#5ba8d4]"
                  >
                    Batal
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "delete" && (
          <div className="space-y-4">
            <input
              className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
              placeholder="🔍 Cari item untuk dihapus..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {loading ? (
              <p className="text-[#7a9ab0] text-sm text-center py-4">
                Memuat...
              </p>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
                {filteredItems.map((it, i) => (
                  <div
                    key={`${it.name}-${i}`}
                    onClick={() => {
                      setDeleteTarget(it.name);
                      setDeleteTargetIndex(items.indexOf(it));
                      setConfirmDelete(false);
                      setMsg(null);
                    }}
                    className={`flex items-center justify-between px-3 py-2 rounded border cursor-pointer transition-colors ${deleteTargetIndex === items.indexOf(it) ? "bg-red-900/20 border-red-700/50 text-red-300" : "bg-[#0d1e2e] border-[#1a3a52] text-[#c8dde8] hover:border-red-700/50"}`}
                  >
                    <span className="text-sm">{it.name}</span>
                    {it.type && (
                      <span className="text-xs text-[#5ba8d4]">{it.type}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
            {deleteTarget && (
              <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-4 space-y-3">
                <p className="text-red-300 text-sm">
                  Hapus item: {deleteTarget}?
                </p>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmDelete}
                    onChange={(e) => setConfirmDelete(e.target.checked)}
                    className="accent-red-500"
                  />
                  <span className="text-sm text-[#c8dde8]">
                    Ya, saya yakin ingin menghapus item ini
                  </span>
                </label>
                <button
                  onClick={handleDelete}
                  disabled={loading || !confirmDelete}
                  className="px-5 py-2 rounded bg-red-700 text-white font-semibold text-sm hover:bg-red-600 disabled:opacity-40"
                >
                  {loading ? "Menghapus..." : "Hapus Item"}
                </button>
              </div>
            )}
          </div>
        )}

        {tab === "view" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#7a9ab0]">
                Total:{" "}
                <span className="text-[#5ba8d4] font-medium">
                  {items.length}
                </span>{" "}
                item
              </span>
              <button
                onClick={loadItems}
                className="text-xs px-3 py-1 rounded border border-[#1a3a52] text-[#7a9ab0] hover:text-[#5ba8d4] hover:border-[#5ba8d4]"
              >
                ↻ Refresh
              </button>
            </div>
            <input
              className="w-full px-3 py-2 rounded bg-[#0d1e2e] border border-[#1a3a52] text-[#c8dde8] text-sm"
              placeholder="🔍 Cari..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {loading ? (
              <p className="text-[#7a9ab0] text-sm text-center py-4">
                Memuat...
              </p>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                {filteredItems.map((it, i) => (
                  <div
                    key={`${it.name}-${i}`}
                    className="bg-[#0d1e2e] border border-[#1a3a52] rounded-lg px-4 py-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-medium text-[#c8dde8]">
                          {it.name}
                        </span>
                        {it.type && (
                          <span className="ml-2 text-xs text-[#5ba8d4]">
                            {it.type}
                          </span>
                        )}
                        {it.date_adding && (
                          <span className="ml-2 text-xs text-[#3a5a72]">
                            📅 {it.date_adding}
                          </span>
                        )}
                      </div>
                    </div>
                    {it.stats && it.stats.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {it.stats.map((s, j) => (
                          <span
                            key={`${i}-${j}`}
                            className="text-xs bg-[#1a3a52] text-[#7bc0e4] px-2 py-0.5 rounded"
                          >
                            {s.stat}
                            {s.amount !== undefined ? ` +${s.amount}` : ""}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main AdminClient ──────────────────────────────────────────────────────
export default function AdminClient() {
  const [mainTab, setMainTab] = useState<MainTab>("items");

  const mainTabCls = (t: MainTab) =>
    `px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
      mainTab === t
        ? "bg-[#5ba8d4] text-[#07111e]"
        : "bg-[#0a1929] text-[#7a9ab0] border border-[#1a3a52] hover:border-[#5ba8d4] hover:text-[#c8dde8]"
    }`;

  return (
    <main className="min-h-screen bg-[#07111e] text-[#c8dde8] px-4 py-8 font-nunito">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/"
            className="text-[#5ba8d4] hover:text-[#7bc0e4] text-sm"
          >
            ← Home
          </Link>
          <div className="text-[#3a5a72]">/</div>
          <div className="text-[#c8dde8] font-semibold">Admin Panel</div>
          <span className="ml-auto text-xs bg-green-900/40 text-green-400 border border-green-800/50 px-2 py-0.5 rounded-full">
            🔒 localhost only
          </span>
        </div>

        <div className="font-rajdhani text-2xl font-bold text-[#5ba8d4] tracking-widest mb-6">
          DATA MANAGER
        </div>

        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setMainTab("items")}
            className={mainTabCls("items")}
          >
            🗡️ Crystal & Equipment
          </button>
          <button onClick={() => setMainTab("mq")} className={mainTabCls("mq")}>
            📖 Main Quest (EXP)
          </button>
        </div>

        {mainTab === "items" && <ItemsPanel />}
        {mainTab === "mq" && <MqPanel />}
      </div>
    </main>
  );
}
