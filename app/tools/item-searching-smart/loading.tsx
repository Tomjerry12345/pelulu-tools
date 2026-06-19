// ─── Fix 2: Loading skeleton ───────────────────────────────────────────────
// File ini otomatis dipakai Next.js sebagai fallback saat server
// masih compute. Taruh di folder yang sama dengan page.tsx.
export default function Loading() {
  return (
    <div className="min-h-screen bg-[#07111e] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-gray-400">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm">Loading items...</p>
      </div>
    </div>
  );
}
