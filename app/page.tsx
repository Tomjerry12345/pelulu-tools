import ToolCard from "@/components/ToolCard";
import ContactBubble from "@/components/ContactBubble";

const tools = [
  {
    href: "/tools/exp-calculator",
    icon: "⚔️",
    title: "EXP Calculator",
    desc: "Calculate EXP MQ And Quest.",
    badge: "ready",
    badgeText: "✓ Ready",
    updates: ["New Update MQ Chapter 16"],
    lastUpdated: "2026-09-25",
  },
  {
    href: "/tools/item-searching-smart",
    icon: "🔍",
    title: "Item Searching Smart",
    desc: "Smartly filter items based on stats, type, and other.",
    badge: "ready",
    badgeText: "✓ Ready",
    updates: [
      "Added new equipment Halloween Event",
      "Added new equipment Boss Junocs (Very Hard Diff)",
      "Added feature Show Event",
      "Added feature Search By Event",
    ],
    lastUpdated: "2026-11-03",
  },
];

export default function HomePage() {
  return (
    <main className="w-full min-h-screen bg-[#07111e] text-[#c8dde8] px-5 py-10 font-nunito">
      {/* HEADER */}
      <div className="text-center mb-10">
        <div className="font-rajdhani text-[32px] sm:text-[42px] font-bold text-[#5ba8d4] tracking-[2px] sm:tracking-[3px] mb-1.5">
          PELULU<span className="text-white">TOOLS</span>
        </div>
        <div className="text-[#7a9ab0] text-sm">
          A collection of tools for Toram Online
        </div>
      </div>

      {/* TOOLS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-175 mx-auto">
        {tools.map((tool) => (
          <ToolCard key={tool.href} tool={tool} />
        ))}
      </div>

      {/* FOOTER */}
      <div className="text-center mt-10 text-[#3a5a72] text-xs">
        pelulu-tools &middot; dev by Ayanokoji Kyo
      </div>

      {/* CONTACT BUBBLE */}
      <ContactBubble />
    </main>
  );
}
