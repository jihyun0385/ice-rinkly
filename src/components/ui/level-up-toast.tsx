"use client";

import React, { useEffect } from "react";
import { useHockey } from "@/components/providers/hockey-store";

export function LevelUpToast() {
  const { levelUpEvent, dismissLevelUp } = useHockey();

  useEffect(() => {
    if (!levelUpEvent) return;
    const timer = setTimeout(() => {
      dismissLevelUp();
    }, 4500);
    return () => clearTimeout(timer);
  }, [levelUpEvent, dismissLevelUp]);

  if (!levelUpEvent) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 top-4 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-accent/30 bg-white p-4 text-primary shadow-xl dark:border-secondary/50 dark:bg-[#101820] dark:text-white dark:shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl dark:bg-secondary/20">
            {levelUpEvent.tier.emoji}
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-accent dark:text-secondary">
              LEVEL UP! 🎉
            </p>
            <p className="mt-0.5 text-base font-extrabold">
              Lv.{levelUpEvent.previousLevel} →{" "}
              <span className="text-amber-600 dark:text-amber-300">
                Lv.{levelUpEvent.newLevel}
              </span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              {levelUpEvent.tier.name} · 누적 출석 {levelUpEvent.totalSessions}회 달성!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissLevelUp}
          aria-label="닫기"
          className="rounded-md px-1.5 py-0.5 text-xs text-slate-400 hover:bg-surface hover:text-primary dark:hover:bg-white/10 dark:hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
