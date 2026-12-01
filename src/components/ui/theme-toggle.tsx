"use client";

import React from "react";
import { useTheme } from "@/components/providers/theme-provider";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

export function ThemeToggle({
  variant = "surface",
  showLabel = false,
}: {
  variant?: "surface" | "dark-header";
  showLabel?: boolean;
}) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const baseCls =
    variant === "dark-header"
      ? "border border-white/20 bg-white/10 text-white hover:bg-white/20"
      : "border border-slate-200 bg-surface text-slate-700 hover:bg-slate-200/70 dark:border-slate-700 dark:bg-[#1a2634] dark:text-slate-200 dark:hover:bg-slate-700";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
      title={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${baseCls}`}
    >
      {isDark ? (
        <SunIcon className="w-4 h-4 text-amber-300" />
      ) : (
        <MoonIcon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
      )}
      {showLabel && <span>{isDark ? "라이트" : "다크"}</span>}
    </button>
  );
}
