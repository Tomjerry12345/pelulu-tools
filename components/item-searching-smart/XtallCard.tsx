"use client";

import React, { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { XtallItem } from "@/lib/item-filtering/types";
import {
  typeClass,
  typeIcon,
  parseStatGroups,
  sortPlain,
} from "@/lib/item-filtering/utils";

interface Props {
  item: XtallItem;
}

// ─── Per-type color themes ─────────────────────────────────────────────────
const TYPE_THEMES: Record<
  string,
  {
    icon: string;
    badge: string;
    border: string;
    borderActive: string;
    shadow: string;
  }
> = {
  normal: {
    icon: "bg-sky-900/30 border-sky-700/40 text-sky-300",
    badge: "bg-sky-900/40 text-sky-300 border-sky-700/40",
    border: "border-fg/10 hover:border-sky-600/40",
    borderActive: "border-sky-600/50",
    shadow: "hover:shadow-sky-900/10 shadow-sky-900/10",
  },
  weapon: {
    icon: "bg-red-900/30 border-red-700/40 text-red-300",
    badge: "bg-red-900/40 text-red-300 border-red-700/40",
    border: "border-fg/10 hover:border-red-600/40",
    borderActive: "border-red-600/50",
    shadow: "hover:shadow-red-900/10 shadow-red-900/10",
  },
  armor: {
    icon: "bg-emerald-900/30 border-emerald-700/40 text-emerald-300",
    badge: "bg-emerald-900/40 text-emerald-300 border-emerald-700/40",
    border: "border-fg/10 hover:border-emerald-600/40",
    borderActive: "border-emerald-600/50",
    shadow: "hover:shadow-emerald-900/10 shadow-emerald-900/10",
  },
  additional: {
    icon: "bg-orange-900/30 border-orange-700/40 text-orange-300",
    badge: "bg-orange-900/40 text-orange-300 border-orange-700/40",
    border: "border-fg/10 hover:border-orange-600/40",
    borderActive: "border-orange-600/50",
    shadow: "hover:shadow-orange-900/10 shadow-orange-900/10",
  },
  special: {
    icon: "bg-fuchsia-900/30 border-fuchsia-700/40 text-fuchsia-300",
    badge: "bg-fuchsia-900/40 text-fuchsia-300 border-fuchsia-700/40",
    border: "border-fg/10 hover:border-fuchsia-600/40",
    borderActive: "border-fuchsia-600/50",
    shadow: "hover:shadow-fuchsia-900/10 shadow-fuchsia-900/10",
  },
};

const DEFAULT_THEME = TYPE_THEMES.normal;

export default function XtallCard({ item }: Props) {
  const [expanded, setExpanded] = useState(false);
  const tc = typeClass(item._source ?? item.type ?? "");
  const icon = typeIcon(item._source ?? item.type ?? "");
  const { plain, groups } = parseStatGroups(item.stats);
  const sorted = sortPlain(plain);

  const badgeLabel = (item._source ?? item.type ?? "").replace(" Crysta", "");
  const theme = TYPE_THEMES[tc] ?? DEFAULT_THEME;

  return (
    <div
      className={`card-in rounded-xl border bg-card cursor-pointer transition-all duration-200 hover:shadow-lg select-none ${
        theme.border
      } ${theme.shadow} ${expanded ? `${theme.borderActive} shadow-lg` : ""}`}
      onClick={() => setExpanded((v) => !v)}
      data-type={tc}
    >
      {/* Event banner — only when the item has an event */}
      {item.event && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-t-[11px] bg-linear-to-r from-yellow-500/25 via-orange-500/15 to-transparent border-b border-yellow-600/30">
          <span className="text-sm leading-none" aria-hidden="true">
            ✨
          </span>
          <span className="text-[9px] font-bold uppercase tracking-widest text-yellow-500/80">
            Event
          </span>
          <span className="text-xs font-bold text-yellow-200 truncate">
            {item.event}
          </span>
        </div>
      )}

      {/* Head */}
      <div className="flex items-start gap-3 p-3">
        {/* Crystal icon */}
        <div
          className={`shrink-0 w-11 h-11 rounded-lg border flex items-center justify-center text-xl ${theme.icon}`}
        >
          {icon}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-100 truncate leading-snug">
            {item.name}
          </div>
          <div className="flex flex-wrap gap-1 mt-1">
            <span
              className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${theme.badge}`}
            >
              {badgeLabel}
            </span>
          </div>
        </div>

        {/* Chevron */}
        <ChevronIcon expanded={expanded} />
      </div>

      {/* Stat pills — always visible */}
      <div className="flex flex-wrap gap-1 px-3 pb-3">
        {sorted.map((s, i) => (
          <span
            key={i}
            className={`inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded-md border ${
              (s.amount ?? 0) >= 0
                ? "bg-emerald-900/30 text-emerald-300 border-emerald-700/30"
                : "bg-red-900/30 text-red-300 border-red-700/30"
            }`}
          >
            {s.stat} {(s.amount ?? 0) > 0 ? "+" : ""}
            {s.amount}
          </span>
        ))}
        {groups.map((g, gi) => (
          <div
            key={gi}
            className="col-span-2 flex flex-wrap gap-1 items-center"
          >
            <span className="inline-flex text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-indigo-900/40 text-indigo-300 border border-indigo-700/30">
              {g.label}
            </span>
            {g.members.map((s, si) => (
              <span
                key={si}
                className={`inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded-md border ${
                  (s.amount ?? 0) >= 0
                    ? "bg-emerald-900/30 text-emerald-300 border-emerald-700/30"
                    : "bg-red-900/30 text-red-300 border-red-700/30"
                }`}
              >
                {s.stat} {(s.amount ?? 0) > 0 ? "+" : ""}
                {s.amount}
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Detail — visible when expanded */}
      <AnimatePresence initial={false}>
        {expanded && (
          <m.div
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <div className="border-t border-fg/10 px-3 pb-3 pt-3 flex flex-col gap-4">
              {/* Stats table */}
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
                  Stats
                </div>
                <table className="w-full text-xs">
                  <tbody>
                    {sorted.map((s, i) => (
                      <tr
                        key={i}
                        className="border-b border-fg/5 last:border-0"
                      >
                        <td className="py-1 text-gray-300">{s.stat}</td>
                        <td
                          className={`py-1 text-right font-semibold ${
                            (s.amount ?? 0) >= 0
                              ? "text-emerald-400"
                              : "text-red-400"
                          }`}
                        >
                          {(s.amount ?? 0) > 0 ? "+" : ""}
                          {s.amount}
                        </td>
                      </tr>
                    ))}
                    {groups.map((g, gi) => (
                      <React.Fragment key={`g-${gi}`}>
                        <tr>
                          <td
                            colSpan={2}
                            className="py-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-900/20 px-2 rounded"
                          >
                            {g.label}
                          </td>
                        </tr>
                        {g.members.map((s, si) => (
                          <tr
                            key={`gm-${gi}-${si}`}
                            className="border-b border-fg/5 last:border-0"
                          >
                            <td className="py-1 pl-2 text-gray-300">
                              {s.stat}
                            </td>
                            <td
                              className={`py-1 text-right font-semibold ${
                                (s.amount ?? 0) >= 0
                                  ? "text-emerald-400"
                                  : "text-red-400"
                              }`}
                            >
                              {(s.amount ?? 0) > 0 ? "+" : ""}
                              {s.amount}
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
                {item.specialNote && (
                  <div className="mt-2 text-[11px] text-yellow-400 bg-yellow-900/20 border border-yellow-700/30 rounded-lg px-3 py-2">
                    ⚠ {item.specialNote}
                  </div>
                )}
              </div>

              {/* Sources */}
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
                  Drop Source{(item.sources?.length ?? 0) > 1 ? "s" : ""}
                </div>
                {item.sources && item.sources.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {item.sources.map((s, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-fg/5 border border-fg/10 px-3 py-2"
                      >
                        <div className="text-xs font-medium text-gray-200">
                          {s.monster}
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          📍 {s.map}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-gray-600 italic">
                    No source data
                  </div>
                )}
              </div>

              {/* Used For */}
              {item.usedFor &&
                ((item.usedFor.upgradeFor?.length ?? 0) > 0 ||
                  (item.usedFor.upgradeInto?.length ?? 0) > 0 ||
                  (item.usedFor.crafting?.length ?? 0) > 0 ||
                  (item.usedFor.furniture?.length ?? 0) > 0) && (
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
                      Used For
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(item.usedFor.upgradeFor ?? []).map((x, i) => (
                        <span
                          key={i}
                          className="inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-900/40 text-blue-300 border border-blue-700/40"
                        >
                          ↓ {x}
                        </span>
                      ))}
                      {(item.usedFor.upgradeInto ?? []).map((x, i) => (
                        <span
                          key={i}
                          className="inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full bg-violet-900/40 text-violet-300 border border-violet-700/40"
                        >
                          ↑ {x}
                        </span>
                      ))}
                      {(item.usedFor.crafting ?? []).map((x, i) => (
                        <span
                          key={i}
                          className="inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-900/40 text-amber-300 border border-amber-700/40"
                        >
                          🔨 {x}
                        </span>
                      ))}
                      {(item.usedFor.furniture ?? []).map((x, i) => (
                        <span
                          key={i}
                          className="inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full bg-teal-900/40 text-teal-300 border border-teal-700/40"
                        >
                          🪑 {x}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      className={`shrink-0 mt-0.5 text-gray-500 transition-transform duration-200 ${
        expanded ? "rotate-180" : "rotate-0"
      }`}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
