import type { Metadata } from "next";
import ExpCalculator from "@/components/exp-calculator/ExpCalculator";

export const metadata: Metadata = {
  title: "EXP Calculator - Pelulu Tools",
  description:
    "Calculate Main Quest · Side Quest · Show Main Quest Materials by Ayanokoji Kyo",
  keywords:
    "toram online, xp calculator, level calculator, toram tools, main quest calculator",
};

export default function ExpCalculatorPage() {
  return <ExpCalculator />;
}
