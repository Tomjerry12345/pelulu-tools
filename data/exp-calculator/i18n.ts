export type Lang = "id" | "en";

export const i18n = {
  id: {
    subtitle: "Hitung progress leveling kamu dengan efisien",
    btn_mq: "Main Quest Calculator",
    btn_quest: "Quest Calculator",
    current_status: "Status Saat Ini",
    lbl_current_level: "Level Saat Ini",
    lbl_level_pct: "Level %",
    lbl_target_level: "Target Level",
    quest_settings: "Pengaturan Quest",
    lbl_select_quest: "Pilih Quest",
    lbl_times_run: "Jumlah Run",
    lbl_custom_exp: "Nilai EXP Custom",
    results_title: "📊 Hasil",
    lbl_xp_required: "XP Dibutuhkan",
    lbl_times_needed: "Jumlah Run Dibutuhkan",
    lbl_after: "Setelah",
    lbl_runs: "Run",
    lbl_quest_xp: "XP Quest",
    mq_range: "Rentang Main Quest",
    lbl_from_quest: "Dari Quest",
    lbl_until_quest: "Sampai Quest",
    chk_skip_venena: "Lewati Pertarungan Venena (+12.5M XP)",
    chk_multiple_mq: "Pengulangan Main Quest (MQ) (Tampilkan Tabel)",
    chk_show_materials: "Tampilkan Bahan MQ",
    mq_results_title: "📊 Hasil Main Quest",
    lbl_total_mq_xp: "Total XP MQ",
    lbl_final_level: "Level Akhir",
    mq_table_title: "📋 Rincian Per Run",
    th_run: "Run #",
    th_final_quest: "Quest Terakhir",
    th_level: "Level",
    err_time_travel:
      "⚠️ Error: Quest awal tidak boleh lebih besar dari quest akhir.",
    err_too_many:
      "⚠️ Error: Terlalu banyak run yang dibutuhkan ({n}), perluas rentang quest.",
    stop_at: "💡 Berhenti di:",
    mq_materials_title: "🧪 Bahan yang Dibutuhkan",
    mq_materials_none:
      "Tidak ada bahan yang diketahui untuk rentang quest ini.",
    mq_materials_for: "Bahan untuk:",
    mat_drop_from: "Drop dari:",
    lbl_skip_mq_cost: "Biaya Skip MQ",
    lbl_skip_mq_quests: "Quest dalam Rentang",
    lbl_spina: "Spina",
  },
  en: {
    subtitle: "Calculate your leveling progress efficiently",
    btn_mq: "Main Quest Calculator",
    btn_quest: "Quest Calculator",
    current_status: "Current Status",
    lbl_current_level: "Current Level",
    lbl_level_pct: "Level %",
    lbl_target_level: "Target Level",
    quest_settings: "Quest Settings",
    lbl_select_quest: "Select Quest",
    lbl_times_run: "Times to Run",
    lbl_custom_exp: "Custom EXP Value",
    results_title: "📊 Results",
    lbl_xp_required: "XP Required",
    lbl_times_needed: "Times Needed",
    lbl_after: "After",
    lbl_runs: "Runs",
    lbl_quest_xp: "Quest XP",
    mq_range: "Main Quest Range",
    lbl_from_quest: "From Quest",
    lbl_until_quest: "Until Quest",
    chk_skip_venena: "Skip Venena Fight (+12.5M XP)",
    chk_multiple_mq: "Multiple MQ Runs (Show Table)",
    chk_show_materials: "Show MQ Materials",
    mq_results_title: "📊 Main Quest Results",
    lbl_total_mq_xp: "Total MQ XP",
    lbl_final_level: "Final Level",
    mq_table_title: "📋 Multiple Run Breakdown",
    th_run: "Run #",
    th_final_quest: "Final Quest",
    th_level: "Level",
    err_time_travel:
      "⚠️ Error: Time travel detected! From quest cannot be after Until quest.",
    err_too_many:
      "⚠️ Error: Too many runs required ({n}), select a wider range between quests.",
    stop_at: "💡 Stop at:",
    mq_materials_title: "🧪 Materials Required",
    mq_materials_none: "No known materials for this quest range.",
    mq_materials_for: "Materials for:",
    mat_drop_from: "Drop from:",
    lbl_skip_mq_cost: "Skip MQ Cost",
    lbl_skip_mq_quests: "Quests in Range",
    lbl_spina: "Spina",
  },
} as const;

export type I18nKey = keyof typeof i18n.id;

export function t(
  lang: Lang,
  key: I18nKey,
  vars?: Record<string, string | number>,
): string {
  let str = i18n[lang][key] as string;
  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, String(v));
    });
  }
  return str;
}
