"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// Muat fitur hanya saat dibutuhkan (code-split) -> bundle awal tetap kecil.
const loadFeatures = () =>
  import("./motionFeatures").then((res) => res.default);

export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {/* Hormati pengaturan "reduce motion" milik perangkat pengguna */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
