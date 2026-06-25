import mqDataJson from "./mqData.json";

export type MqEntry = { id: string; en: string; xp: number | "" };

export const mqDataBilingual: MqEntry[] = mqDataJson as MqEntry[];

// Build flat key/value arrays (non-chapter entries only)
export type MqOption = { label: string; labelEn: string; bilingualIdx: number };

export function buildMqOptions(): MqOption[] {
  const options: MqOption[] = [];
  let chapter = 0;
  let episode = 0;
  mqDataBilingual.forEach((entry, idx) => {
    if (entry.xp === "") {
      chapter++;
    } else {
      episode++;
      options.push({
        label: `Bab ${chapter}.${episode} - ${entry.id}`,
        labelEn: `Ch. ${chapter}.${episode} - ${entry.en}`,
        bilingualIdx: idx,
      });
    }
  });
  return options;
}
