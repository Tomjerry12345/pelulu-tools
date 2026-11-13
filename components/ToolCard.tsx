"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

interface Tool {
  href: string;
  icon: string;
  title: string;
  desc: string;
  badge: string;
  badgeText: string;
  updates?: string[];
  lastUpdated?: string;
}

export default function ToolCard({
  tool,
  index = 0,
}: {
  tool: Tool;
  index?: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    setLoading(true);
    router.push(tool.href);
  };

  return (
    <m.div
      onClick={handleClick}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{
        duration: 0.4,
        delay: 0.1 + index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col bg-panel border border-line rounded-xl p-5 overflow-hidden
                 transition-colors duration-200 hover:border-[#1a6fa8] cursor-pointer select-none"
    >
      {/* top accent bar */}
      <span
        className="absolute top-0 left-0 right-0 h-0.75 bg-linear-to-r from-[#1a6fa8] to-accent-2
                   opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      />

      {/* Loading overlay */}
      <AnimatePresence>
        {loading && (
          <m.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-page/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl"
          >
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-accent-2 border-t-transparent rounded-full animate-spin" />
              <span className="text-[11px] text-accent-2 font-semibold tracking-wide">
                Loading...
              </span>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Icon */}
      <div
        className="w-11 h-11 rounded-[10px] bg-panel-2 border border-line
                   flex items-center justify-center mb-3.5 text-[22px]"
      >
        {tool.icon}
      </div>

      {/* Title */}
      <div className="font-rajdhani font-bold text-[18px] text-ink mb-1.5 tracking-[0.5px]">
        {tool.title}
      </div>

      {/* Desc */}
      <div className="text-[13px] text-ink-2 leading-relaxed">{tool.desc}</div>

      {/* Updates list */}
      {tool.updates && tool.updates.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1">
          {tool.updates.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-1.5 text-[11px] text-ink-mid"
            >
              <span className="mt-0.75 text-[#1a6fa8] shrink-0">▸</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom row: badge + last updated */}
      <div className="flex items-center justify-between mt-3.5 gap-2">
        {tool.badge === "ready" ? (
          <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-ok-bg text-ok border border-ok-line tracking-[0.5px]">
            {tool.badgeText}
          </span>
        ) : (
          <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-warn-bg text-warn border border-warn-line tracking-[0.5px]">
            {tool.badgeText}
          </span>
        )}

        {tool.lastUpdated && (
          <span className="text-[10px] text-ink-3 shrink-0">
            Updated {tool.lastUpdated}
          </span>
        )}
      </div>
    </m.div>
  );
}
