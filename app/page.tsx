import ToolCard from "@/components/ToolCard";
import ContactBubble from "@/components/ContactBubble";
import FadeIn from "@/components/motion/FadeIn";
import ThemeToggle from "@/components/ThemeToggle";

const tools = [
  {
    href: "/tools/exp-calculator",
    icon: "⚔️",
    title: "EXP Calculator",
    desc: "Calculate EXP from Main Quests (MQ) and Side Quests.",
    badge: "ready",
    badgeText: "✓ Ready",
    updates: ["Updated with Main Quest Chapter 16.131 (Latest Chapter)"],
    lastUpdated: "2026-11-22",
  },
  {
    href: "/tools/item-searching-smart",
    icon: "🔍",
    title: "Smart Item Search",
    desc: "Easily search and filter items based on stats, item type, and more.",
    badge: "ready",
    badgeText: "✓ Ready",
    updates: [
      "Added new 16 Million Downloads event equipment",
      "Added new equipment from the latest chapter update",
    ],
    lastUpdated: "2026-11-22",
  },
];

export default function HomePage() {
  return (
    <main className="relative w-full min-h-screen bg-page text-ink px-5 py-10 font-nunito">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      {/* HEADER */}
      <FadeIn className="text-center mb-10">
        <div className="font-rajdhani text-[32px] sm:text-[42px] font-bold text-accent-2 tracking-[2px] sm:tracking-[3px] mb-1.5">
          PELULU<span className="text-fg">TOOLS</span>
        </div>
        <div className="text-ink-2 text-sm">
          A collection of tools for Toram Online
        </div>
      </FadeIn>

      {/* TOOLS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-175 mx-auto">
        {tools.map((tool, i) => (
          <ToolCard key={tool.href} tool={tool} index={i} />
        ))}
      </div>

      {/* FOOTER */}
      <FadeIn
        className="text-center mt-10 text-ink-3 text-xs"
        delay={0.3}
        y={0}
      >
        pelulu-tools &middot; dev by Ayanokoji Kyo
      </FadeIn>

      {/* CONTACT BUBBLE */}
      <ContactBubble />
    </main>
  );
}
