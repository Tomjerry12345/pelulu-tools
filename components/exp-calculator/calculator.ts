const xpCache: Record<number, number> = {};

export function getXP(lv: number): number {
  if (xpCache[lv] !== undefined) return xpCache[lv];
  return (xpCache[lv] = Math.floor(0.025 * lv ** 4 + 2 * lv));
}

export function getTotalXP(
  begin: number,
  beginPct: number,
  end: number,
): number {
  let xp = Math.floor((1 - beginPct / 100) * getXP(begin));
  for (let i = begin + 1; i < end; i++) xp += getXP(i);
  return xp;
}

export function addXP(
  begin: number,
  beginPct: number,
  extraXP: number,
): [number, number] {
  const xpToNextLv = (1 - beginPct / 100) * getXP(begin);
  if (extraXP < xpToNextLv) {
    const currentXP = (beginPct / 100) * getXP(begin) + extraXP;
    return [begin, Math.floor((100 * currentXP) / getXP(begin))];
  }
  let remaining = extraXP - xpToNextLv;
  let lv = begin + 1;
  while (getXP(lv) <= remaining) {
    remaining -= getXP(lv);
    lv++;
  }
  return [lv, Math.floor((100 * remaining) / getXP(lv))];
}

export function formatNumber(num: number): string {
  return num.toLocaleString();
}
