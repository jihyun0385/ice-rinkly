import type {
  ActivityType,
  GameOutcome,
  ScheduleStatus,
  TeamKind,
} from "@/types/hockey";

export function TeamKindBadge({ kind }: { kind: TeamKind }) {
  if (kind === "MANAGED") {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 dark:bg-slate-200/15 dark:text-slate-200">
        공식 팀
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-secondary/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#235474] dark:bg-secondary/20 dark:text-secondary">
      외부 팀
    </span>
  );
}

export function ActivityTypeBadge({ type }: { type: ActivityType }) {
  const styles: Record<ActivityType, { label: string; cls: string }> = {
    GAME: {
      label: "경기",
      cls: "bg-amber-100 text-amber-800 border border-amber-200/80 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30",
    },
    TRAINING: {
      label: "팀 훈련",
      cls: "bg-sky-100 text-sky-800 border border-sky-200/80 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/30",
    },
    PRACTICE: {
      label: "개인 연습",
      cls: "bg-slate-100 text-slate-700 border border-slate-200/80 dark:bg-slate-700/60 dark:text-slate-200 dark:border-slate-600/60",
    },
    GUEST: {
      label: "게스트",
      cls: "bg-teal-100 text-teal-800 border border-teal-200/80 dark:bg-teal-500/20 dark:text-teal-300 dark:border-teal-500/30",
    },
  };
  const info = styles[type];
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${info.cls}`}
    >
      {info.label}
    </span>
  );
}

export function StatusBadge({ status }: { status: ScheduleStatus }) {
  const map: Record<ScheduleStatus, { label: string; cls: string }> = {
    ATTENDED: {
      label: "참석 완료",
      cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    },
    UPCOMING: {
      label: "예정",
      cls: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
    },
    ABSENT: {
      label: "미참석",
      cls: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    },
    CANCELLED: {
      label: "취소",
      cls: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
    },
  };
  const info = map[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${info.cls}`}
    >
      {info.label}
    </span>
  );
}

export function OutcomeBadge({ outcome }: { outcome: GameOutcome }) {
  const map: Record<GameOutcome, { label: string; cls: string }> = {
    WIN: { label: "승", cls: "bg-emerald-600 text-white" },
    DRAW: { label: "무", cls: "bg-slate-500 text-white" },
    LOSS: { label: "패", cls: "bg-rose-500 text-white" },
    PENDING: {
      label: "경기 전",
      cls: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    },
  };
  const info = map[outcome];
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[11px] font-bold ${info.cls}`}
    >
      {info.label}
    </span>
  );
}

export function StatPill({ goals, assists }: { goals: number; assists: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-accent dark:bg-secondary/20 dark:text-secondary">
      <span>{goals}G</span>
      <span className="opacity-60">·</span>
      <span>{assists}A</span>
    </span>
  );
}
