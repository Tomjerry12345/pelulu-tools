import Link from "next/link";

const tools = [
  {
    href: "/tools/exp-calculator",
    icon: "⚔️",
    title: "EXP Calculator",
    desc: "Calculate EXP requirements, grind duration, and your character's level progress.",
    badge: "ready",
    badgeText: "✓ Ready",
  },
  {
    href: "/tools/item-searching-smart",
    icon: "🔍",
    title: "Item Searching Smart",
    desc: "Smartly filter items based on stats, type, and your needs.",
    badge: "ready",
    badgeText: "✓ Ready",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#07111e] text-[#c8dde8] px-5 py-10 font-nunito">
      {/* HEADER */}
      <div className="text-center mb-10">
        <div className="font-rajdhani text-[42px] font-bold text-[#5ba8d4] tracking-[3px] mb-1.5">
          PELULU<span className="text-white">TOOLS</span>
        </div>
        <div className="text-[#7a9ab0] text-sm">
          A collection of tools for Toram Online
        </div>
      </div>

      {/* TOOLS GRID */}
      <div className="grid grid-cols-2 gap-4 max-w-175 mx-auto">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group relative block bg-[#0d1f2d] border border-[#1a3a52] rounded-xl p-5 overflow-hidden
                       transition-all duration-200 hover:border-[#1a6fa8] hover:-translate-y-1 no-underline text-inherit"
          >
            {/* top accent bar */}
            <span
              className="absolute top-0 left-0 right-0 h-0.75 bg-linear-to-rfrom-[#1a6fa8] to-[#5ba8d4]
                         opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            />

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
          </Link>
        ))}
      </div>

      {/* FOOTER */}
      <div className="text-center mt-10 text-[#3a5a72] text-xs">
        pelulu-tools &middot; dev by Ayanokoji Kyo
      </div>
    </main>
  );
}
