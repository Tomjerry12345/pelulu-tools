"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { EquipItem } from "@/lib/item-filtering/types";
import {
  equipIcon,
  parseStatGroups,
  sortPlain,
} from "@/lib/item-filtering/utils";

interface Props {
  item: EquipItem;
}

// ─── Lightbox ─────────────────────────────────────────────────────────────
function ImageLightbox({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <m.div
      className="fixed inset-0 z-9999 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      {/* Close button */}
      <button
        className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-all"
        onClick={onClose}
        aria-label="Close"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Image container */}
      <m.div
        className="relative max-w-[90vw] max-h-[90vh] rounded-2xl overflow-hidden bg-card border border-fg/10 shadow-2xl p-4"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="max-w-[80vw] max-h-[80vh] object-contain rounded-lg"
        />
        <div className="mt-3 text-center text-sm font-medium text-gray-300">
          {alt}
        </div>
      </m.div>
    </m.div>,
    document.body,
  );
}

export default function EquipCard({ item }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const icon = equipIcon(item._equipType ?? "");
  const label = (item._equipType ?? "equip").replace(/_/g, " ");
  const { plain, groups } = parseStatGroups(item.stats);
  const sorted = sortPlain(plain);

  return (
    <>
      <AnimatePresence>
        {lightboxOpen && item.imageUrl && (
          <ImageLightbox
            key="lightbox"
            src={item.imageUrl}
            alt={item.name ?? "Item image"}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </AnimatePresence>

      <div
        className={`card-in rounded-xl border bg-card cursor-pointer transition-all duration-200 hover:border-amber-600/40 hover:shadow-lg hover:shadow-amber-900/10 select-none ${
          expanded
            ? "border-amber-600/50 shadow-lg shadow-amber-900/10"
            : "border-fg/10"
        }`}
        onClick={() => setExpanded((v) => !v)}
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
          {/* Icon — clickable for lightbox */}
          <div
            className={`shrink-0 w-20 h-20 rounded-lg bg-amber-900/20 border border-amber-700/30 flex items-center justify-center overflow-hidden ${
              item.imageUrl
                ? "cursor-zoom-in hover:border-amber-500/60 hover:brightness-110 transition-all"
                : ""
            }`}
            onClick={(e) => {
              if (!item.imageUrl) return;
              e.stopPropagation();
              setLightboxOpen(true);
            }}
          >
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.imageUrl}
                alt={item.name ?? ""}
                className="object-contain w-full h-full p-1"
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
            <div className="mt-1 mb-2">
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-900/40 text-amber-300 border border-amber-700/40">
                {label}
              </span>
            </div>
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

          <ChevronIcon expanded={expanded} />
        </div>

        {/* Detail */}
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
                            className={`py-1 text-right font-semibold ${(s.amount ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}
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
                              className="border-b border-fg/5 last:border-0"
                            >
                              <td className="py-1 pl-2 text-gray-300">
                                {s.stat}
                              </td>
                              <td
                                className={`py-1 text-right font-semibold ${(s.amount ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}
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

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
                    Source
                  </div>
                  {item.sources && item.sources.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {item.sources.map((s, i) => (
                        <div
                          key={i}
                          className="rounded-lg bg-fg/5 border border-fg/10 px-3 py-2"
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
                    <div className="text-xs text-gray-600 italic">
                      No source data
                    </div>
                  )}
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      className={`shrink-0 mt-0.5 text-gray-500 transition-transform duration-200 ${expanded ? "rotate-180" : "rotate-0"}`}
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
