"use client";

import { useRef, useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

type Theme = "dark" | "light";

const STORAGE_KEY = "pelulu-theme";

// Sumber kebenaran tema = atribut data-theme di <html>
// (diset oleh skrip di <head> sebelum halaman tampil -> tidak berkedip).
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

const getServerSnapshot = (): Theme => "dark";

export default function ThemeToggle({
  className = "",
}: {
  className?: string;
}) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const busy = useRef(false);

  const toggle = () => {
    if (busy.current) return; // abaikan klik saat transisi masih berjalan

    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;

    const apply = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* storage diblokir -> tema tetap berganti, hanya tidak tersimpan */
      }
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Browser tanpa View Transitions / reduce motion -> ganti langsung
    if (!document.startViewTransition || reduceMotion) {
      apply();
      return;
    }

    busy.current = true;
    root.dataset.vt = "sweep";
    const transition = document.startViewTransition(apply);
    transition.finished.finally(() => {
      busy.current = false;
      delete root.dataset.vt;
    });
  };

  return (
    <m.button
      type="button"
      onClick={toggle}
      whileTap={{ scale: 0.9 }}
      aria-label={
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      title={theme === "dark" ? "Light theme" : "Dark theme"}
      className={`relative w-8 h-8 shrink-0 rounded-lg bg-panel-2 border border-line text-ink-2 hover:text-ink hover:border-[#1a6fa8] flex items-center justify-center overflow-hidden transition-colors cursor-pointer ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={theme}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="flex"
        >
          {theme === "dark" ? <MoonIcon /> : <SunIcon />}
        </m.span>
      </AnimatePresence>
    </m.button>
  );
}

function SunIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}
