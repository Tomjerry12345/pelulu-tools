"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Tool {
  href: string;
  icon: string;
  title: string;
  desc: string;
  badge: string;
  badgeText: string;
}

export default function ToolCard({ tool }: { tool: Tool }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    setLoading(true);
    router.push(tool.href);
  };

  return (
    <div
      onClick={handleClick}
      className="group relative block bg-[#0d1f2d] border border-[#1a3a52] rounded-xl p-5 overflow-hidden
                 transition-all duration-200 hover:border-[#1a6fa8] hover:-translate-y-1 cursor-pointer select-none"
    >
      {/* top accent bar */}
      <span
        className="absolute top-0 left-0 right-0 h-0.75 bg-linear-to-r from-[#1a6fa8] to-[#5ba8d4]
                   opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      />

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 bg-[#07111e]/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl">
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-[#5ba8d4] border-t-transparent rounded-full animate-spin" />
            <span className="text-[11px] text-[#5ba8d4] font-semibold tracking-wide">
              Loading...
            </span>
          </div>
        </div>
      )}

      <div
        className="w-11 h-11 rounded-[10px] bg-[#0a1929] border border-[#1a3a52]
                   flex items-center justify-center mb-3.5 text-[22px]"
      >
        {tool.icon}
      </div>

      <div className="font-rajdhani font-bold text-[18px] text-[#c8dde8] mb-1.5 tracking-[0.5px]">
        {tool.title}
      </div>

      <div className="text-[13px] text-[#7a9ab0] leading-relaxed">
        {tool.desc}
      </div>

      {tool.badge === "ready" ? (
        <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-3.5 bg-[#0a2e1a] text-[#4caf82] border border-[#1a5c38] tracking-[0.5px]">
          {tool.badgeText}
        </span>
      ) : (
        <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-3.5 bg-[#1a2214] text-[#8ab454] border border-[#3a5218] tracking-[0.5px]">
          {tool.badgeText}
        </span>
      )}
    </div>
  );
}
