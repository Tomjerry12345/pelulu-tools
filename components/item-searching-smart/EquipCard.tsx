"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { EquipItem } from "@/lib/item-filtering/types";
import {
  equipIcon,
  parseStatGroups,
  sortPlain,
} from "@/lib/item-filtering/utils";

interface Props {
  item: EquipItem;
}

export default function EquipCard({ item }: Props) {
  const [expanded, setExpanded] = useState(false);
  const icon = equipIcon(item._equipType ?? "");
  const label = (item._equipType ?? "equip").replace(/_/g, " ");
  const { plain, groups } = parseStatGroups(item.stats);
  const sorted = sortPlain(plain);

  return (
    <div
      className={`rounded-xl border bg-[#13112a] cursor-pointer transition-all duration-200 hover:border-amber-600/40 hover:shadow-lg hover:shadow-amber-900/10 select-none ${
        expanded
          ? "border-amber-600/50 shadow-lg shadow-amber-900/10"
          : "border-white/10"
      }`}
      onClick={() => setExpanded((v) => !v)}
    >
      {/* Head */}
      <div className="flex items-start gap-3 p-3">
        {/* Icon */}
        <div className="flex-shrink-0 w-20 h-20 rounded-lg bg-amber-900/20 border border-amber-700/30 flex items-center justify-center overflow-hidden">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.name ?? ""}
              width={80}
              height={80}
              className="object-contain w-full h-full p-1"
              unoptimized
            />
          ) : (
            <span className="text-3xl">{icon}</span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-100 truncate leading-snug">
            {item.name ?? "Unknown"}
          </div>

          {/* Badge */}
          <div className="mt-1 mb-2">
            <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-900/40 text-amber-300 border border-amber-700/40">
              {label}
            </span>
          </div>

          {/* Stat pills */}
          <div className="flex flex-wrap gap-1">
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
              <div key={gi} className="flex flex-wrap gap-1 items-center">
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
        </div>

        {/* Chevron */}
        <ChevronIcon expanded={expanded} />
      </div>

      {/* Detail */}
      {expanded && (
        <div className="border-t border-white/10 px-3 pb-3 pt-3 flex flex-col gap-4">
          {/* Stats section */}
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Stats
            </div>
            <table className="w-full text-xs">
              <tbody>
                {sorted.map((s, i) => (
                  <tr key={i} className="border-b border-white/5 last:border-0">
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
                  <React.Fragment key={`gh-${gi}`}>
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
                        className="border-b border-white/5 last:border-0"
                      >
                        <td className="py-1 pl-2 text-gray-300">{s.stat}</td>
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
          </div>

          {/* Source section */}
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Source
            </div>
            {item.sources && item.sources.length > 0 ? (
              <div className="flex flex-col gap-2">
                {item.sources.map((s, i) => (
                  <div
                    key={i}
                    className="rounded-lg bg-white/5 border border-white/10 px-3 py-2"
                  >
                    <div className="text-xs font-medium text-gray-200">
                      {s.monster ?? s.name ?? "?"}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      📍 {s.map ?? s.location ?? "?"}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-gray-600 italic">No source data</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      className={`flex-shrink-0 mt-0.5 text-gray-500 transition-transform duration-200 ${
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
