"use client";

import { useState, useMemo } from "react";
import { type Lang, t } from "../../data/exp-calculator/i18n";
import { questData } from "../../data/exp-calculator/questData";
import {
  mqDataBilingual,
  buildMqOptions,
} from "../../data/exp-calculator/mqData";
import { mqMaterials } from "../../data/exp-calculator/materials";
import { getXP, getTotalXP, addXP, formatNumber } from "./calculator";

const LV_CAP = 325;
const mqOptions = buildMqOptions();

// ── shared input/select styles ──────────────────────────────
const inputCls =
  "w-full px-2 py-1.5 rounded-md text-sm bg-[#07111e] border-2 border-[#1a3a52] text-[#c8dde8] focus:outline-none focus:border-[#1a6fa8] transition-colors";
const labelCls = "block mb-1 text-xs font-bold text-[#8ab4cb]";
const sectionCls =
  "bg-[#0a1929] border border-[#1a3a52] rounded-xl px-4 py-3 mb-3";
const checkboxLabelCls =
  "flex items-center gap-1.5 text-xs text-[#8ab4cb] cursor-pointer";

export default function ExpCalculator() {
  const [mode, setMode] = useState<"mq" | "quest">("mq");

  // shared
  const [currentLevel, setCurrentLevel] = useState(1);
  const [levelPct, setLevelPct] = useState(0);
  const [targetLevel, setTargetLevel] = useState(LV_CAP);

  const [currentLevelStr, setCurrentLevelStr] = useState("1");
  const [levelPctStr, setLevelPctStr] = useState("0");
  const [targetLevelStr, setTargetLevelStr] = useState(String(LV_CAP));

  // quest mode
  const [questValue, setQuestValue] = useState("15000000");
  const [customExp, setCustomExp] = useState(1);
  const [questTimes, setQuestTimes] = useState(1);

  // mq mode
  const [mqFrom, setMqFrom] = useState(mqOptions[0].bilingualIdx);
  const [mqUntil, setMqUntil] = useState(
    mqOptions[mqOptions.length - 1].bilingualIdx,
  );
  const [skipVenena, setSkipVenena] = useState(true);
  const [multipleMq, setMultipleMq] = useState(false);
  const [showMaterials, setShowMaterials] = useState(true);

  // detect browser lang on mount
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === "undefined") return "id";
    const bl = navigator.language || "id";
    return bl.toLowerCase().startsWith("id") ? "id" : "en";
  });

  // ── Quest results ────────────────────────────────────────
  const questResults = useMemo(() => {
    const exp = questValue === "custom" ? customExp : parseInt(questValue) || 0;
    const xpRequired = getTotalXP(currentLevel, levelPct, targetLevel);
    const timesNeeded = exp > 0 ? Math.ceil(xpRequired / exp) : 0;
    const [finalLv, finalPct] = addXP(currentLevel, levelPct, exp * questTimes);
    return { exp, xpRequired, timesNeeded, finalLv, finalPct };
  }, [currentLevel, levelPct, targetLevel, questValue, customExp, questTimes]);

  // ── MQ results ───────────────────────────────────────────
  const mqResults = useMemo(() => {
    if (mqFrom > mqUntil)
      return {
        error: "err_time_travel" as const,
        mqXP: 0,
        mqLv: 1,
        mqLvP: 0,
        stopLabel: "",
        tableRows: [],
        tooMany: false,
        questCount: 0,
        spinaCost: 0,
      };

    // Collect XP from bilingual entries in range
    let mqXP = 0;
    const targetXP = getTotalXP(currentLevel, levelPct, targetLevel);
    let stopBilingualIdx = mqFrom;
    let stopped = false;

    for (let i = mqFrom; i <= mqUntil; i++) {
      const entry = mqDataBilingual[i];
      if (!entry || entry.xp === "") continue;
      mqXP += entry.xp as number;
      if (i === 85 && !skipVenena) mqXP += 12500000;
      if (!stopped && mqXP > targetXP) {
        stopped = true;
        stopBilingualIdx = i;
      }
    }

    const [mqLv, mqLvP] = addXP(currentLevel, levelPct, mqXP);

    // Stop label
    const stopOpt = mqOptions.find((o) => o.bilingualIdx === stopBilingualIdx);
    const stopLabel = stopOpt
      ? lang === "id"
        ? stopOpt.label
        : stopOpt.labelEn
      : "";

    // Multiple MQ table
    const tableRows: {
      run: number;
      finalQuest: string;
      lv: number;
      lvP: number;
    }[] = [];
    let tooMany = false;

    if (multipleMq && mqXP > 0) {
      const targetXP2 = getTotalXP(currentLevel, levelPct, targetLevel);
      const runs = Math.floor(targetXP2 / mqXP);
      if (runs > 100) {
        tooMany = true;
      } else {
        let lv = currentLevel;
        let lvP = levelPct;
        const untilOpt = mqOptions.find((o) => o.bilingualIdx === mqUntil);
        const untilLabel = untilOpt
          ? lang === "id"
            ? untilOpt.label
            : untilOpt.labelEn
          : "";
        for (let i = 1; i <= runs; i++) {
          [lv, lvP] = addXP(lv, lvP, mqXP);
          tableRows.push({ run: i, finalQuest: untilLabel, lv, lvP });
        }
        // partial last run
        const exact = runs === Math.ceil(targetXP2 / mqXP);
        if (!exact) {
          let stackedXP = 0;
          let stopIdx = mqFrom;
          for (let i = mqFrom; i <= mqUntil; i++) {
            const entry = mqDataBilingual[i];
            if (!entry || entry.xp === "") continue;
            stackedXP += entry.xp as number;
            if (i === 85 && !skipVenena) stackedXP += 12500000;
            const newXP =
              getTotalXP(currentLevel, levelPct, lv) +
              (lvP / 100) * getXP(lv + 1) +
              stackedXP;
            if (newXP > targetXP2) {
              stopIdx = i;
              [lv, lvP] = addXP(lv, lvP, stackedXP);
              break;
            }
          }
          const stopO = mqOptions.find((o) => o.bilingualIdx === stopIdx);
          const stopL = stopO
            ? lang === "id"
              ? stopO.label
              : stopO.labelEn
            : "";
          tableRows.push({ run: runs + 1, finalQuest: stopL, lv, lvP });
        }
      }
    }

    // Count quests (skip chapter headers) for spina cost
    let questCount = 0;
    for (let i = mqFrom; i <= mqUntil; i++) {
      const entry = mqDataBilingual[i];
      if (entry && entry.xp !== "") questCount++;
    }
    const spinaCost = questCount * 500_000;

    return {
      error: null,
      mqXP,
      mqLv,
      mqLvP,
      stopLabel: stopped && !multipleMq ? stopLabel : "",
      tableRows,
      tooMany,
      questCount,
      spinaCost,
    };
  }, [
    currentLevel,
    levelPct,
    targetLevel,
    mqFrom,
    mqUntil,
    skipVenena,
    multipleMq,
    lang,
  ]);

  // ── Materials ────────────────────────────────────────────
  const materials = useMemo(() => {
    if (!showMaterials) return [];
    const questIdsInRange = new Set<string>();
    for (let i = mqFrom; i <= mqUntil; i++) {
      const entry = mqDataBilingual[i];
      if (entry && entry.xp !== "") questIdsInRange.add(entry.id);
    }
    return mqMaterials.filter((m) => questIdsInRange.has(m.questId));
  }, [mqFrom, mqUntil, showMaterials]);

  // ── Render ───────────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen bg-[#07111e] p-2.5 font-(family-name:--font-nunito)]">
      <div className="bg-[#0d1f2d] border border-[#1a3a52] rounded-xl px-5 py-3 flex flex-col flex-1 overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
        {/* Lang switcher */}
        <div className="flex justify-end gap-1 mb-2">
          {(["id", "en"] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-2.5 py-1 text-xs font-bold rounded-md border transition-all ${
                lang === l
                  ? "bg-[#1a6fa8] text-white border-[#1a6fa8]"
                  : "bg-[#07111e] text-[#7a9ab0] border-[#1a3a52] hover:bg-[#1a3a52] hover:text-[#c8dde8]"
              }`}
            >
              {l === "id" ? "🇮🇩 ID" : "🇬🇧 EN"}
            </button>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-center text-[#5ba8d4] text-2xl font-bold mb-1">
          ⚔️ EXP Calculator - Pelulu Tools
        </h1>
        <p className="text-center text-[#7a9ab0] text-sm mb-3">
          {t(lang, "subtitle")}
        </p>

        {/* Mode switch */}
        <div className="flex gap-2.5 justify-center flex-wrap mb-3">
          {(["mq", "quest"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-6 py-2 rounded-lg font-bold text-sm transition-all hover:-translate-y-0.5 ${
                mode === m
                  ? "bg-linear-to-br from-[#1a6fa8] to-[#0d4a73] text-white"
                  : "bg-[#1a3a52] text-[#7a9ab0]"
              }`}
            >
              {t(lang, m === "mq" ? "btn_mq" : "btn_quest")}
            </button>
          ))}
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-[#1a6fa8] scrollbar-track-[#0d1f2d]">
          {/* Current status */}
          <div className={sectionCls}>
            <h3 className="text-[#5ba8d4] text-sm font-bold mb-2">
              {t(lang, "current_status")}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  label: t(lang, "lbl_current_level"),
                  strValue: currentLevelStr,
                  setter: (v: string) => {
                    setCurrentLevelStr(v);
                    setCurrentLevel(parseInt(v) || 1);
                  },
                  min: 1,
                  max: 300,
                },
                {
                  label: t(lang, "lbl_level_pct"),
                  strValue: levelPctStr,
                  setter: (v: string) => {
                    setLevelPctStr(v);
                    setLevelPct(parseInt(v) || 0);
                  },
                  min: 0,
                  max: 99,
                },
                {
                  label: t(lang, "lbl_target_level"),
                  strValue: targetLevelStr,
                  setter: (v: string) => {
                    setTargetLevelStr(v);
                    setTargetLevel(parseInt(v) || 1);
                  },
                  min: 1,
                  max: LV_CAP,
                },
              ].map(({ label, strValue, setter, min, max }) => (
                <div key={label} className="flex flex-col">
                  <label className={labelCls}>{label}</label>
                  <input
                    type="number"
                    className={inputCls}
                    value={strValue}
                    min={min}
                    max={max}
                    onChange={(e) => setter(e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Quest mode */}
          {mode === "quest" && (
            <>
              <div className={sectionCls}>
                <h3 className="text-[#5ba8d4] text-sm font-bold mb-2">
                  {t(lang, "quest_settings")}
                </h3>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <label className={labelCls}>
                      {t(lang, "lbl_select_quest")}
                    </label>
                    <select
                      className={inputCls}
                      value={questValue}
                      onChange={(e) => setQuestValue(e.target.value)}
                    >
                      {questData.map((q) => (
                        <option key={q.id} value={String(q.value)}>
                          {q.value === "custom"
                            ? q[lang]
                            : `${q[lang]} - ${formatNumber(q.value as number)} XP`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>
                      {t(lang, "lbl_times_run")}
                    </label>
                    <input
                      type="number"
                      className={inputCls}
                      min={1}
                      value={questTimes}
                      onChange={(e) =>
                        setQuestTimes(parseInt(e.target.value) || 1)
                      }
                    />
                  </div>
                </div>
                {questValue === "custom" && (
                  <div>
                    <label className={labelCls}>
                      {t(lang, "lbl_custom_exp")}
                    </label>
                    <input
                      type="number"
                      className={inputCls}
                      min={1}
                      value={customExp}
                      onChange={(e) =>
                        setCustomExp(parseInt(e.target.value) || 1)
                      }
                    />
                  </div>
                )}
              </div>

              {/* Quest results */}
              <div className="bg-linear-to-br from-[#0d4a73] to-[#07111e] border border-[#1a6fa8] rounded-xl px-4 py-3 text-white">
                <h3 className="font-bold text-sm mb-2">
                  {t(lang, "results_title")}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      label: t(lang, "lbl_xp_required"),
                      value: formatNumber(questResults.xpRequired),
                    },
                    {
                      label: t(lang, "lbl_times_needed"),
                      value: formatNumber(questResults.timesNeeded),
                    },
                    {
                      label: `${t(lang, "lbl_after")} ${questTimes} ${t(lang, "lbl_runs")}`,
                      value: `Lv.${questResults.finalLv} (${questResults.finalPct}%)`,
                    },
                    {
                      label: t(lang, "lbl_quest_xp"),
                      value: formatNumber(questResults.exp),
                    },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-white/10 rounded-md p-2">
                      <div className="text-xs opacity-90 mb-1">{label}</div>
                      <div className="text-lg font-bold">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* MQ mode */}
          {mode === "mq" && (
            <>
              <div className={sectionCls}>
                <h3 className="text-[#5ba8d4] text-sm font-bold mb-2">
                  {t(lang, "mq_range")}
                </h3>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <label className={labelCls}>
                      {t(lang, "lbl_from_quest")}
                    </label>
                    <select
                      className={inputCls}
                      value={mqFrom}
                      onChange={(e) => setMqFrom(parseInt(e.target.value))}
                    >
                      {mqOptions.map((o) => (
                        <option key={o.bilingualIdx} value={o.bilingualIdx}>
                          {lang === "id" ? o.label : o.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>
                      {t(lang, "lbl_until_quest")}
                    </label>
                    <select
                      className={inputCls}
                      value={mqUntil}
                      onChange={(e) => setMqUntil(parseInt(e.target.value))}
                    >
                      {mqOptions.map((o) => (
                        <option key={o.bilingualIdx} value={o.bilingualIdx}>
                          {lang === "id" ? o.label : o.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 mt-1">
                  <label className={checkboxLabelCls}>
                    <input
                      type="checkbox"
                      checked={skipVenena}
                      onChange={(e) => setSkipVenena(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    {t(lang, "chk_skip_venena")}
                  </label>
                  <label className={checkboxLabelCls}>
                    <input
                      type="checkbox"
                      checked={multipleMq}
                      onChange={(e) => setMultipleMq(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    {t(lang, "chk_multiple_mq")}
                  </label>
                  <label className={checkboxLabelCls}>
                    <input
                      type="checkbox"
                      checked={showMaterials}
                      onChange={(e) => setShowMaterials(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    {t(lang, "chk_show_materials")}
                  </label>
                </div>
              </div>

              {/* MQ error */}
              {mqResults.error && (
                <div className="bg-[#ff6b6b] text-white rounded-xl px-4 py-3 text-sm mb-3">
                  {t(lang, mqResults.error)}
                </div>
              )}

              {/* MQ results */}
              {!mqResults.error && (
                <div className="bg-linear-to-br from-[#0d4a73] to-[#07111e] border border-[#1a6fa8] rounded-xl px-4 py-3 text-white mb-3">
                  <h3 className="font-bold text-sm mb-2">
                    {t(lang, "mq_results_title")}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white/10 rounded-md p-2">
                      <div className="text-xs opacity-90 mb-1">
                        {t(lang, "lbl_total_mq_xp")}
                      </div>
                      <div className="text-lg font-bold">
                        {formatNumber(mqResults.mqXP)}
                      </div>
                    </div>
                    <div className="bg-white/10 rounded-md p-2">
                      <div className="text-xs opacity-90 mb-1">
                        {t(lang, "lbl_final_level")}
                      </div>
                      <div className="text-lg font-bold">
                        Lv.{mqResults.mqLv} ({mqResults.mqLvP}%)
                      </div>
                    </div>
                  </div>

                  {/* Spina skip cost */}
                  <div className="bg-amber-500/15 border border-amber-500/30 rounded-md p-2 mt-2">
                    <div className="text-xs text-amber-300/80 mb-1 font-semibold">
                      💰 {t(lang, "lbl_skip_mq_cost")}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-white/60">
                        {t(lang, "lbl_skip_mq_quests")}:{" "}
                        <span className="text-white font-bold">
                          {mqResults.questCount}
                        </span>
                        {" × 500.000"}
                      </div>
                      <div className="text-base font-bold text-amber-300">
                        {formatNumber(mqResults.spinaCost)}{" "}
                        <span className="text-xs font-normal text-amber-400/70">
                          {t(lang, "lbl_spina")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {mqResults.stopLabel && (
                    <div className="bg-white/10 rounded-md p-2 mt-2 text-sm">
                      <strong>{t(lang, "stop_at")}</strong>{" "}
                      {mqResults.stopLabel}
                    </div>
                  )}

                  {/* Materials */}
                  {showMaterials && materials.length > 0 && (
                    <div className="bg-white/10 rounded-md p-3 mt-2 text-sm">
                      <div className="font-bold text-[#a8d4ed] mb-2 text-xs">
                        🧪 {t(lang, "mq_materials_title")}
                      </div>
                      {materials.map((m) => {
                        const entry = mqDataBilingual.find(
                          (e) => e.id === m.questId,
                        );
                        const questName = entry
                          ? lang === "id"
                            ? entry.id
                            : entry.en
                          : m.questId;
                        const opt = mqOptions.find(
                          (o) =>
                            mqDataBilingual[o.bilingualIdx].id === m.questId,
                        );
                        const displayName = opt
                          ? lang === "id"
                            ? opt.label
                            : opt.labelEn
                          : questName;
                        return (
                          <div key={m.questId} className="mb-2 last:mb-0">
                            <div className="text-xs text-white/70 mb-1">
                              {t(lang, "mq_materials_for")}{" "}
                              <strong className="text-[#c8dde8]">
                                {displayName}
                              </strong>
                            </div>
                            <ol className="pl-4 list-decimal text-white/90 space-y-0.5">
                              {m.items.map((item) => (
                                <li
                                  key={item.name_id}
                                  className="text-xs leading-relaxed"
                                >
                                  <span className="font-semibold text-white">
                                    {lang === "id"
                                      ? item.name_id
                                      : item.name_en}{" "}
                                    <span className="text-[#f0c060] font-bold">
                                      ×{item.qty}
                                    </span>
                                  </span>{" "}
                                  <span className="text-white/60">
                                    (
                                    {lang === "id"
                                      ? item.source_id
                                      : item.source_en}
                                    )
                                  </span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Too many runs error */}
              {mqResults.tooMany && (
                <div className="bg-[#ff6b6b] text-white rounded-xl px-4 py-3 text-sm mb-3">
                  {t(lang, "err_too_many", { n: ">100" })}
                </div>
              )}

              {/* Multiple MQ table */}
              {multipleMq &&
                !mqResults.tooMany &&
                mqResults.tableRows.length > 0 && (
                  <div className="border-2 border-[#1a6fa8] rounded-xl overflow-hidden mb-3">
                    <div className="bg-[#0d4a73] px-4 py-2">
                      <h3 className="text-white font-bold text-sm">
                        {t(lang, "mq_table_title")}
                      </h3>
                    </div>
                    <div className="max-h-50 overflow-y-auto">
                      <table className="w-full text-xs text-[#c8dde8] border-collapse">
                        <thead className="sticky top-0 bg-[#0a1929]">
                          <tr>
                            {[
                              t(lang, "th_run"),
                              t(lang, "th_final_quest"),
                              t(lang, "th_level"),
                            ].map((h) => (
                              <th
                                key={h}
                                className="px-2 py-2 text-left text-[#5ba8d4] font-bold border-b-2 border-[#1a3a52]"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {mqResults.tableRows.map((row, i) => (
                            <tr
                              key={row.run}
                              className={`border-b border-[#1a3a52] hover:bg-[#1a3a52] ${i % 2 === 1 ? "bg-[#0a1929]" : ""}`}
                            >
                              <td className="px-2 py-1.5">{row.run}</td>
                              <td className="px-2 py-1.5">{row.finalQuest}</td>
                              <td className="px-2 py-1.5">
                                {row.lv} ({row.lvP}%)
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-2 text-white/80 text-xs py-1">
        <p>
          Source from{" "}
          <a
            href="https://toramtools.github.io/"
            target="_blank"
            rel="noreferrer"
            className="underline text-white"
          >
            Toram Tools
          </a>{" "}
          • Developed by{" "}
          <a
            href="https://github.com/Tomjerry12345"
            target="_blank"
            rel="noreferrer"
            className="underline text-white"
          >
            Ayanokoji Kyo
          </a>{" "}
          🎮
        </p>
        <p className="text-[11px] mt-1 opacity-70">
          This site is not affiliated with Asobimo, Inc. Toram Online is a
          trademark of Asobimo, Inc.
        </p>
      </div>
    </div>
  );
}
