"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { AddScheduleModal } from "@/components/schedule/add-schedule-modal";
import type { TournamentPrefill } from "@/components/schedule/tournament-import-panel";
import { TEAM_ROSTER_MEMBERS } from "@/data/mock-data";
import {
  ActivityTypeBadge,
  OutcomeBadge,
  StatPill,
} from "@/components/ui/badges";
import { CalendarIcon, CheckCircleIcon, PlusIcon } from "@/components/ui/icons";
import type {
  CoachFeedback,
  FeedbackCategory,
  NoticeCategory,
  StaffRoleType,
  TeamMemberRecord,
} from "@/types/hockey";

const NOTICE_CATEGORY_META: Record<
  NoticeCategory,
  { label: string; badgeClass: string }
> = {
  GENERAL: {
    label: "일반 공지",
    badgeClass:
      "bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
  },
  TOURNAMENT: {
    label: "대회 안내",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  },
  EVENT: {
    label: "행사 · 친선",
    badgeClass:
      "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  },
};

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  "스케이팅",
  "슈팅",
  "패스·시야",
  "포지셔닝",
  "체력·컨디션",
  "종합",
];

function formatDotDate(iso?: string | null): string {
  if (!iso) return "";
  return iso.replaceAll("-", ".");
}

function formatDuration(startedAt?: string, endedAt?: string | null): string {
  if (!startedAt) return "";
  const start = new Date(`${startedAt}T00:00:00`);
  const end = endedAt
    ? new Date(`${endedAt}T00:00:00`)
    : new Date("2026-12-01T00:00:00");
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";
  const totalMonths = Math.max(
    1,
    (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth()) +
      1
  );
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years > 0 && months > 0) return `${years}년 ${months}개월`;
  if (years > 0) return `${years}년`;
  return `${months}개월`;
}

function getAttendanceRate(m: TeamMemberRecord): number {
  if (!m.totalSessions || m.totalSessions <= 0) return 0;
  return Math.min(100, Math.round((m.attendedSessions / m.totalSessions) * 100));
}

function AdminFeedbackCard({
  fb,
  scheduleLabel,
  onUpdate,
  onDelete,
}: {
  fb: CoachFeedback;
  scheduleLabel?: string;
  onUpdate: (
    id: string,
    updates: {
      category?: FeedbackCategory;
      rating?: 1 | 2 | 3 | 4 | 5;
      comment?: string;
      nextDrill?: string;
    }
  ) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>(fb.category);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(fb.rating);
  const [comment, setComment] = useState(fb.comment);
  const [nextDrill, setNextDrill] = useState(fb.nextDrill ?? "");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onUpdate(fb.id, {
      category,
      rating,
      comment: comment.trim(),
      nextDrill,
    });
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-accent/40 bg-white p-4 space-y-3 shadow-2xs dark:border-secondary/40 dark:bg-[#0e1721]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-primary">
            {fb.memberName} 피드백 수정
          </span>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-xs font-semibold text-slate-400 hover:text-primary"
          >
            취소
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
            className="rounded-lg border border-slate-200 bg-surface px-2.5 py-1 text-xs font-semibold text-primary dark:border-slate-700 dark:bg-[#131d28]"
          >
            {FEEDBACK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`text-sm ${
                  n <= rating
                    ? "text-amber-500"
                    : "text-slate-300 dark:text-slate-600"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={3}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#131d28]"
        />

        <input
          type="text"
          value={nextDrill}
          onChange={(e) => setNextDrill(e.target.value)}
          placeholder="추천 드릴 (선택)"
          className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#131d28]"
        />

        <div className="flex justify-end gap-2">
          <button
            type="submit"
            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
          >
            저장
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-surface/70 p-4 space-y-2 dark:border-slate-800 dark:bg-[#0e1721]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent dark:bg-secondary dark:text-[#101820]">
            {fb.memberName.slice(0, 1)}
          </span>
          <span className="text-sm font-extrabold text-primary">
            {fb.memberName}
          </span>
          <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-500/20 dark:text-blue-300">
            {fb.category}
          </span>
        </div>
        <span className="text-xs font-bold text-amber-500">
          {"★".repeat(fb.rating)}
        </span>
      </div>
      {scheduleLabel && (
        <p className="text-[11px] font-semibold text-slate-400">
          {scheduleLabel}
        </p>
      )}
      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
        {fb.comment}
      </p>
      {fb.nextDrill && (
        <p className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-slate-600 dark:bg-[#131d28] dark:text-slate-300">
          <strong className="text-accent dark:text-secondary">추천 드릴:</strong>{" "}
          {fb.nextDrill}
        </p>
      )}
      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
        <span>
          작성: {fb.coachName} ({fb.createdAt})
        </span>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setCategory(fb.category);
              setRating(fb.rating);
              setComment(fb.comment);
              setNextDrill(fb.nextDrill ?? "");
              setEditing(true);
            }}
            className="font-semibold text-accent hover:underline dark:text-secondary"
          >
            수정
          </button>
          <button
            type="button"
            onClick={() => onDelete(fb.id)}
            className="font-semibold text-rose-500 hover:underline"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
}

function MemberRow({
  member,
  isStaff,
  onUpdate,
  onRemove,
}: {
  member: TeamMemberRecord;
  isStaff: boolean;
  onUpdate: (
    id: string,
    updates: Partial<
      Pick<
        TeamMemberRecord,
        | "email"
        | "accountLinked"
        | "memberType"
        | "isTeamAdmin"
        | "startedAt"
        | "endedAt"
        | "status"
      >
    >
  ) => void;
  onRemove: (id: string) => void;
}) {
  const [editMode, setEditMode] = useState<"NONE" | "PERIOD" | "ACCOUNT">("NONE");
  const [startedAt, setStartedAt] = useState(member.startedAt);
  const [isEnded, setIsEnded] = useState(
    Boolean(member.endedAt) || member.status === "ENDED"
  );
  const [endedAt, setEndedAt] = useState(member.endedAt ?? "2026-12-01");
  const [emailInput, setEmailInput] = useState(member.email ?? "");

  const pct = getAttendanceRate(member);
  const duration = formatDuration(member.startedAt, member.endedAt);

  const handleSavePeriod = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(member.id, {
      startedAt,
      endedAt: isEnded ? endedAt || "2026-12-01" : null,
      status: isEnded
        ? "ENDED"
        : member.status === "PENDING"
          ? "PENDING"
          : "ACTIVE",
    });
    setEditMode("NONE");
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim();
    onUpdate(member.id, {
      email: cleaned || undefined,
      accountLinked: Boolean(cleaned),
    });
    setEditMode("NONE");
  };

  const handleUnlinkAccount = () => {
    setEmailInput("");
    onUpdate(member.id, {
      email: undefined,
      accountLinked: false,
    });
    setEditMode("NONE");
  };

  const barColor =
    pct >= 80
      ? "bg-emerald-500"
      : pct >= 60
        ? "bg-accent dark:bg-secondary"
        : "bg-amber-500";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-surface/50 p-4 transition hover:border-slate-300 dark:border-slate-800 dark:bg-[#0e1721] dark:hover:border-slate-700">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Identity & Role & Account Link */}
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-extrabold text-accent dark:bg-secondary/20 dark:text-secondary">
            {member.name.slice(0, 1)}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-extrabold text-primary">
                {member.name}
              </span>
              {member.memberType === "DIRECTOR" && (
                <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                  감독
                </span>
              )}
              {member.memberType === "COACH" && (
                <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                  코치
                </span>
              )}
              {member.isTeamAdmin && (
                <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-accent dark:bg-secondary/20 dark:text-secondary">
                  팀 관리자
                </span>
              )}
              {member.status === "PENDING" && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  승인 대기
                </span>
              )}
              {member.status === "ENDED" && (
                <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  활동 종료
                </span>
              )}
            </div>

            {/* Account Link Badge */}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              {member.accountLinked && member.email ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  계정 연결 · {member.email}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  계정 미연결
                </span>
              )}
            </div>

            {/* Activity Period */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-primary">
                {formatDotDate(member.startedAt)} ~{" "}
                {member.endedAt ? formatDotDate(member.endedAt) : "현재"}
              </span>
              {duration && <span className="text-slate-400">({duration})</span>}
            </div>
          </div>
        </div>

        {/* Attendance Rate + Actions */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:gap-4">
          {member.status !== "PENDING" && (
            <div className="min-w-[140px]">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  {isStaff ? "참여율" : "출석률"}
                </span>
                <span className="font-extrabold text-primary">
                  {member.totalSessions > 0 ? `${pct}%` : "-"}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-0.5 text-right text-[10px] text-slate-400">
                {member.attendedSessions} / {member.totalSessions}회
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {member.status === "PENDING" ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(member.id, { status: "ACTIVE", endedAt: null })
                  }
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  가입 승인
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(member.id)}
                  className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  거절
                </button>
              </>
            ) : (
              <>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate(member.id, {
                        memberType:
                          member.memberType === "DIRECTOR" ? "COACH" : "DIRECTOR",
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-secondary hover:text-primary dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-300"
                  >
                    {member.memberType === "DIRECTOR" ? "코치로 변경" : "감독으로 변경"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEmailInput(member.email ?? "");
                    setEditMode((prev) =>
                      prev === "ACCOUNT" ? "NONE" : "ACCOUNT"
                    );
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-accent hover:text-accent dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-300 dark:hover:border-secondary dark:hover:text-secondary"
                >
                  {member.accountLinked ? "계정 변경" : "계정 연결"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartedAt(member.startedAt);
                    setIsEnded(
                      Boolean(member.endedAt) || member.status === "ENDED"
                    );
                    setEndedAt(member.endedAt ?? "2026-12-01");
                    setEditMode((prev) =>
                      prev === "PERIOD" ? "NONE" : "PERIOD"
                    );
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:border-accent hover:text-accent dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-300 dark:hover:border-secondary dark:hover:text-secondary"
                >
                  기간 수정
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(member.id)}
                  className="rounded-lg px-2 py-1.5 text-[11px] font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                  삭제
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Inline Account Link Editor */}
      {editMode === "ACCOUNT" && (
        <form
          onSubmit={handleSaveAccount}
          className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800"
        >
          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="연결할 RINKLY 계정 이메일 (예: coach@rinkly.kr)"
            className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#131d28]"
          />
          <button
            type="submit"
            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
          >
            계정 연결 저장
          </button>
          {member.accountLinked && (
            <button
              type="button"
              onClick={handleUnlinkAccount}
              className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
            >
              연결 해제
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditMode("NONE")}
            className="text-xs font-semibold text-slate-400 hover:text-primary"
          >
            취소
          </button>
        </form>
      )}

      {/* Inline Activity Period Editor */}
      {editMode === "PERIOD" && (
        <form
          onSubmit={handleSavePeriod}
          className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800"
        >
          <label className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
            시작일
            <input
              type="date"
              required
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-primary dark:border-slate-700 dark:bg-[#131d28]"
            />
          </label>
          <label className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={isEnded}
              onChange={(e) => setIsEnded(e.target.checked)}
              className="rounded border-slate-300"
            />
            활동 종료일 설정
          </label>
          {isEnded && (
            <input
              type="date"
              min={startedAt || undefined}
              value={endedAt}
              onChange={(e) => setEndedAt(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-primary dark:border-slate-700 dark:bg-[#131d28]"
            />
          )}
          <div className="ml-auto flex items-center gap-2">
            <button
              type="submit"
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
            >
              저장
            </button>
            <button
              type="button"
              onClick={() => setEditMode("NONE")}
              className="text-xs font-semibold text-slate-400 hover:text-primary"
            >
              취소
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function AdminScheduleYoutubeRow({
  scheduleId,
  youtubeUrl,
  onSave,
}: {
  scheduleId: string;
  youtubeUrl?: string;
  onSave: (scheduleId: string, url: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [urlInput, setUrlInput] = useState(youtubeUrl ?? "");

  if (editing) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(scheduleId, urlInput);
          setEditing(false);
        }}
        className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800"
      >
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="유튜브 다시보기 링크 (예: https://youtu.be/...)"
          className="min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-primary focus:border-rose-400 focus:outline-none dark:border-slate-700 dark:bg-[#131d28]"
        />
        <button
          type="submit"
          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
        >
          저장
        </button>
        {youtubeUrl && (
          <button
            type="button"
            onClick={() => {
              onSave(scheduleId, "");
              setUrlInput("");
              setEditing(false);
            }}
            className="text-xs font-semibold text-rose-500 hover:underline"
          >
            삭제
          </button>
        )}
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-xs font-semibold text-slate-400 hover:text-primary"
        >
          취소
        </button>
      </form>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-xs dark:border-slate-800">
      {youtubeUrl ? (
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-5 w-6 shrink-0 items-center justify-center rounded bg-rose-600 text-[9px] font-bold text-white">
            ▶
          </span>
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate font-semibold text-rose-600 hover:underline dark:text-rose-400"
          >
            훈련 영상 YouTube 보기 ↗
          </a>
        </div>
      ) : (
        <span className="text-[11px] text-slate-400">
          첨부된 링크가 없습니다.
        </span>
      )}
      <button
        type="button"
        onClick={() => {
          setUrlInput(youtubeUrl ?? "");
          setEditing(true);
        }}
        className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-300 dark:hover:text-rose-400"
      >
        {youtubeUrl ? "유튜브 링크 수정" : "+ 유튜브 링크 첨부"}
      </button>
    </div>
  );
}

export default function AdminPage() {
  const {
    adminTeams,
    hasAdminTeam,
    teamMembers,
    schedules,
    feedbacks,
    notices,
    adminUpdateRosterStat,
    updateScheduleYoutubeUrl,
    updateCoachFeedback,
    deleteCoachFeedback,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    addNotice,
    toggleCloseNoticePoll,
    deleteNotice,
  } = useHockey();

  const [selectedTeamId, setSelectedTeamId] = useState(
    adminTeams[0]?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<
    "MEMBERS" | "STAFF" | "GAMES" | "FEEDBACK" | "NOTICES"
  >("MEMBERS");
  const [memberStatusFilter, setMemberStatusFilter] = useState<
    "ALL" | "ACTIVE" | "PENDING" | "ENDED"
  >("ALL");
  const [memberSearch, setMemberSearch] = useState("");
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberStart, setNewMemberStart] = useState("2026-12-01");

  const [showAddStaff, setShowAddStaff] = useState(false);
  const [newStaffRole, setNewStaffRole] = useState<StaffRoleType>("COACH");
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffStart, setNewStaffStart] = useState("2026-12-01");

  // Notice & Tournament Poll Form State
  const [showAddNotice, setShowAddNotice] = useState(false);
  const [noticeCategoryFilter, setNoticeCategoryFilter] = useState<
    "ALL" | NoticeCategory
  >("ALL");
  const [noticeCategory, setNoticeCategory] =
    useState<NoticeCategory>("GENERAL");
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeSummary, setNoticeSummary] = useState("");
  const [noticePinned, setNoticePinned] = useState(false);
  const [includePoll, setIncludePoll] = useState(false);
  const [pollCompName, setPollCompName] = useState("");
  const [pollDivision, setPollDivision] = useState("Div 2");
  const [pollLocation, setPollLocation] = useState("하남 아이스박스");
  const [pollDeadline, setPollDeadline] = useState("2026-12-15");

  const [feedbackMemberFilter, setFeedbackMemberFilter] =
    useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDefaultTab, setModalDefaultTab] = useState<"SINGLE" | "TOURNAMENT">(
    "SINGLE"
  );
  const [tournamentPrefill, setTournamentPrefill] = useState<
    TournamentPrefill | undefined
  >(undefined);

  if (!hasAdminTeam) {
    return (
      <div className="mx-auto max-w-lg py-12">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-2xl dark:bg-[#0d151e]">
            🛡️
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-primary">
            팀 관리자 권한이 필요합니다
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            현재 계정에 관리자로 연결된 팀이 없습니다. 팀 관리자로 등록된 계정이거나,
            관리자 역할로 로그인한 경우에만 이 페이지를 조회할 수 있습니다.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-primary hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e] dark:hover:bg-slate-800"
            >
              마이페이지로 돌아가기
            </Link>
            <Link
              href="/auth"
              className="rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
            >
              관리자 계정 전환 · 가입
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const effectiveTeamId =
    adminTeams.find((t) => t.id === selectedTeamId)?.id ??
    adminTeams[0]?.id ??
    "";

  const scopedRecords = teamMembers.filter((m) => m.teamId === effectiveTeamId);
  const membersOnly = scopedRecords.filter((m) => m.memberType === "MEMBER");
  const staffOnly = scopedRecords
    .filter((m) => m.memberType === "DIRECTOR" || m.memberType === "COACH")
    .sort((a, b) =>
      a.memberType === "DIRECTOR" && b.memberType !== "DIRECTOR" ? -1 : 1
    );

  const activeMembers = membersOnly.filter((m) => m.status === "ACTIVE");
  const pendingMembers = membersOnly.filter((m) => m.status === "PENDING");
  const endedMembers = membersOnly.filter((m) => m.status === "ENDED");
  const linkedStaffCount = staffOnly.filter((s) => s.accountLinked).length;

  const avgAttendanceRate =
    activeMembers.length > 0
      ? Math.round(
          activeMembers.reduce((sum, m) => sum + getAttendanceRate(m), 0) /
            activeMembers.length
        )
      : 0;

  const statusOrder = { PENDING: 0, ACTIVE: 1, ENDED: 2 } as const;
  const filteredMembers = membersOnly
    .filter((m) => {
      if (memberStatusFilter !== "ALL" && m.status !== memberStatusFilter) {
        return false;
      }
      const q = memberSearch.trim().toLowerCase();
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !(m.email ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  const teamSchedules = schedules.filter((s) => s.teamId === effectiveTeamId);
  const teamFeedbacks = feedbacks.filter((fb) => {
    if (fb.teamId !== effectiveTeamId) return false;
    if (feedbackMemberFilter !== "ALL" && fb.memberId !== feedbackMemberFilter) {
      return false;
    }
    return true;
  });
  const teamGames = teamSchedules.filter(
    (s) => s.activityType === "GAME" && s.game?.rosterStats
  );

  const wins = teamGames.filter((g) => g.game?.outcome === "WIN").length;
  const draws = teamGames.filter((g) => g.game?.outcome === "DRAW").length;
  const losses = teamGames.filter((g) => g.game?.outcome === "LOSS").length;

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    addTeamMember({
      teamId: effectiveTeamId,
      name: newMemberName,
      email: newMemberEmail,
      memberType: "MEMBER",
      startedAt: newMemberStart,
    });
    setNewMemberName("");
    setNewMemberEmail("");
    setShowAddMember(false);
  };

  const handleAddStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim()) return;
    addTeamMember({
      teamId: effectiveTeamId,
      name: newStaffName,
      email: newStaffEmail,
      memberType: newStaffRole,
      startedAt: newStaffStart,
    });
    setNewStaffName("");
    setNewStaffEmail("");
    setShowAddStaff(false);
  };

  const teamNotices = notices.filter((n) => n.teamId === effectiveTeamId);
  const filteredNotices = teamNotices.filter((n) => {
    if (noticeCategoryFilter === "ALL") return true;
    const cat: NoticeCategory = n.category ?? (n.poll ? "TOURNAMENT" : "GENERAL");
    return cat === noticeCategoryFilter;
  });

  const handleNoticeCategoryChange = (nextCategory: NoticeCategory) => {
    setNoticeCategory(nextCategory);
    if (nextCategory === "GENERAL") {
      setIncludePoll(false);
    } else if (nextCategory === "TOURNAMENT") {
      setIncludePoll(true);
    }
  };

  const handleAddNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim()) return;
    const shouldAttachPoll = noticeCategory !== "GENERAL" && includePoll;
    addNotice({
      teamId: effectiveTeamId,
      category: noticeCategory,
      title: noticeTitle,
      summary: noticeSummary,
      isPinned: noticePinned,
      poll: shouldAttachPoll
        ? {
            title: `${pollCompName.trim() || noticeTitle.trim()} 참가 여부 투표`,
            competitionName: pollCompName.trim() || noticeTitle.trim(),
            division:
              noticeCategory === "TOURNAMENT"
                ? pollDivision.trim() || undefined
                : undefined,
            location: pollLocation.trim() || undefined,
            deadline: pollDeadline || "2026-12-15",
            isClosed: false,
          }
        : undefined,
    });
    setNoticeTitle("");
    setNoticeSummary("");
    setPollCompName("");
    setShowAddNotice(false);
  };

  const openScheduleModalNormally = () => {
    setModalDefaultTab("SINGLE");
    setTournamentPrefill(undefined);
    setModalOpen(true);
  };

  const openTournamentFromPoll = (prefill: TournamentPrefill) => {
    setModalDefaultTab("TOURNAMENT");
    setTournamentPrefill(prefill);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent dark:text-secondary">
            TEAM ADMIN DASHBOARD
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-primary">
            팀 관리자 대시보드
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            팀 회원·활동 기간·출석률과 코치·감독 계정 연결, 일정 및 공식 경기 기록을 통합 관리합니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={effectiveTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-primary shadow-xs dark:border-slate-700 dark:bg-[#131d28]"
          >
            {adminTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={openScheduleModalNormally}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
          >
            <PlusIcon className="w-4 h-4" />
            <span>공식 일정·경기 등록</span>
          </button>
        </div>
      </div>

      {/* Admin KPI Cards */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            활동 회원
          </p>
          <p className="mt-2 text-2xl font-extrabold text-primary">
            {activeMembers.length}
            <span className="ml-0.5 text-sm text-slate-400">명</span>
          </p>
          <p className="mt-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            {pendingMembers.length > 0
              ? `가입 승인 대기 ${pendingMembers.length}명`
              : `활동 종료 ${endedMembers.length}명`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            코치 · 감독
          </p>
          <p className="mt-2 text-2xl font-extrabold text-primary">
            {staffOnly.length}
            <span className="ml-0.5 text-sm text-slate-400">명</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            계정 연결 {linkedStaffCount} / {staffOnly.length}명
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            회원 평균 출석률
          </p>
          <p className="mt-2 text-2xl font-extrabold text-accent dark:text-secondary">
            {avgAttendanceRate}%
          </p>
          <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            활동 중 회원 기준
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            12월 공식 전적
          </p>
          <p className="mt-2 text-2xl font-extrabold text-primary">
            {wins}승 {draws}무 {losses}패
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            등록된 공식 경기 {teamGames.length}건
          </p>
        </div>
      </section>

      {/* Pending Join Requests Spotlight Card (Always visible at top when pending > 0) */}
      {pendingMembers.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs dark:border-amber-500/30 dark:bg-amber-500/10 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 items-center rounded-full bg-amber-500 px-2.5 text-[11px] font-extrabold text-white">
                가입 승인 대기 {pendingMembers.length}명
              </span>
              <h2 className="text-sm font-extrabold text-primary">
                새 팀 가입 신청을 확인해 주세요
              </h2>
            </div>
            {pendingMembers.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  pendingMembers.forEach((m) =>
                    updateTeamMember(m.id, { status: "ACTIVE", endedAt: null })
                  );
                }}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                전체 승인
              </button>
            )}
          </div>

          <div className="mt-3 grid gap-2.5 md:grid-cols-2">
            {pendingMembers.map((applicant) => (
              <div
                key={applicant.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200/80 bg-white px-3.5 py-2.5 dark:border-amber-500/25 dark:bg-[#131d28]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-extrabold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    {applicant.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-primary">
                      {applicant.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {applicant.email || "이메일 미입력"} ·{" "}
                      {formatDotDate(applicant.startedAt)} 신청
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateTeamMember(applicant.id, {
                        status: "ACTIVE",
                        endedAt: null,
                      })
                    }
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    가입 승인
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTeamMember(applicant.id)}
                    className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    거절
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Admin Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
        {(
          [
            {
              key: "MEMBERS",
              label: `회원 관리 (${membersOnly.length})`,
            },
            {
              key: "STAFF",
              label: `코치 · 감독 (${staffOnly.length})`,
            },
            {
              key: "GAMES",
              label: `일정 · 경기 검수 (${teamGames.length})`,
            },
            {
              key: "FEEDBACK",
              label: `피드백 관리 (${feedbacks.filter((fb) => fb.teamId === effectiveTeamId).length})`,
            },
            {
              key: "NOTICES",
              label: `공지 · 투표 (${teamNotices.length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.key
                ? "bg-accent text-white shadow-2xs dark:bg-secondary dark:text-[#101820]"
                : "text-slate-600 hover:bg-surface hover:text-primary dark:text-slate-300 dark:hover:bg-[#0d151e]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Members Roster, Activity Period, Attendance Rate & Account Link */}
      {activeTab === "MEMBERS" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-extrabold text-primary">
                팀 회원 명단 · 활동 기간 · 출석률
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                회원별 활동 기간과 출석률을 확인하고, RINKLY 계정 연결 및 가입 승인을 처리합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddMember((v) => !v)}
              className="inline-flex items-center gap-1.5 self-start rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] sm:self-auto"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>회원 추가</span>
            </button>
          </div>

          {showAddMember && (
            <form
              onSubmit={handleAddMemberSubmit}
              className="grid gap-3 rounded-2xl border border-accent/30 bg-blue-50/40 p-4 dark:border-secondary/30 dark:bg-secondary/10 sm:grid-cols-12"
            >
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  회원 이름 *
                </label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="예: 정민호"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  연결할 RINKLY 계정 이메일 (선택)
                </label>
                <input
                  type="email"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="member@rinkly.kr"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  활동 시작일
                </label>
                <input
                  type="date"
                  value={newMemberStart}
                  onChange={(e) => setNewMemberStart(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>
              <div className="flex items-end gap-1.5 sm:col-span-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-accent py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
                >
                  등록
                </button>
              </div>
            </form>
          )}

          {/* Member Filter & Search */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center rounded-xl bg-surface p-1 dark:bg-[#0d151e]">
              {(
                [
                  { value: "ALL", label: `전체 (${membersOnly.length})` },
                  { value: "ACTIVE", label: `활동 중 (${activeMembers.length})` },
                  {
                    value: "PENDING",
                    label: `승인 대기 (${pendingMembers.length})`,
                  },
                  { value: "ENDED", label: `종료 (${endedMembers.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setMemberStatusFilter(f.value)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    memberStatusFilter === f.value
                      ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                      : "text-slate-500 hover:text-primary dark:text-slate-400"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="이름 또는 이메일 검색"
              className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e] sm:w-56"
            />
          </div>

          <div className="space-y-2.5">
            {filteredMembers.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                조건에 맞는 회원이 없습니다.
              </p>
            ) : (
              filteredMembers.map((member) => (
                <MemberRow
                  key={member.id}
                  member={member}
                  isStaff={false}
                  onUpdate={updateTeamMember}
                  onRemove={removeTeamMember}
                />
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 2: Coaches & Directors Management + Account Linking */}
      {activeTab === "STAFF" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-extrabold text-primary">
                코치 · 감독 관리 및 계정 연결
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                팀의 감독과 코치를 추가·삭제하고, RINKLY 계정을 연결해 훈련 피드백 권한을 부여합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddStaff((v) => !v)}
              className="inline-flex items-center gap-1.5 self-start rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] sm:self-auto"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>코치 · 감독 추가</span>
            </button>
          </div>

          {showAddStaff && (
            <form
              onSubmit={handleAddStaffSubmit}
              className="grid gap-3 rounded-2xl border border-accent/30 bg-blue-50/40 p-4 dark:border-secondary/30 dark:bg-secondary/10 sm:grid-cols-12"
            >
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  구분 *
                </label>
                <select
                  value={newStaffRole}
                  onChange={(e) =>
                    setNewStaffRole(e.target.value as StaffRoleType)
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                >
                  <option value="COACH">코치</option>
                  <option value="DIRECTOR">감독</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  이름 *
                </label>
                <input
                  type="text"
                  required
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="예: 박현수"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  계정 이메일 연결 (선택)
                </label>
                <input
                  type="email"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  placeholder="coach@rinkly.kr"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  활동 시작일
                </label>
                <input
                  type="date"
                  value={newStaffStart}
                  onChange={(e) => setNewStaffStart(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>
              <div className="flex items-end sm:col-span-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-accent py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
                >
                  추가
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {staffOnly.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                등록된 감독·코치가 없습니다. 상단 버튼으로 추가해 주세요.
              </p>
            ) : (
              staffOnly.map((staff) => (
                <MemberRow
                  key={staff.id}
                  member={staff}
                  isStaff
                  onUpdate={updateTeamMember}
                  onRemove={removeTeamMember}
                />
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 3: Official Schedules & Game Record Review */}
      {activeTab === "GAMES" && (
        <div className="space-y-6">
          {/* Official Schedule Attendance Progress */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
            <h2 className="text-base font-extrabold text-primary">
              팀 훈련 · 경기 참여 현황
            </h2>
            <div className="mt-4 space-y-3">
              {teamSchedules.map((sch) => {
                const cap = sch.capacity ?? 24;
                const reg = sch.registeredCount ?? 0;
                const pct = Math.min(100, Math.round((reg / cap) * 100));
                return (
                  <div
                    key={sch.id}
                    className="rounded-2xl border border-slate-100 bg-surface/70 p-4 dark:border-slate-800 dark:bg-[#0e1721]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ActivityTypeBadge type={sch.activityType} />
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {sch.date} {sch.startTime}
                        </span>
                        <span className="text-sm font-bold text-primary">
                          {sch.title}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-primary">
                        참여 {reg} / {cap}명 ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-accent dark:bg-secondary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <AdminScheduleYoutubeRow
                      scheduleId={sch.id}
                      youtubeUrl={sch.youtubeUrl}
                      onSave={updateScheduleYoutubeUrl}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Admin Game Record Review & Adjustment Panel */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
            <div>
              <h2 className="text-base font-extrabold text-primary">
                공식 경기 회원별 골·어시스트 기록 검수 및 수정
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                회원이 직접 등록한 골(G)·어시스트(A)를 팀 관리자가 확인·보정하고 공식 검수 완료 처리할 수 있습니다.
              </p>
            </div>

            <div className="mt-4 space-y-5">
              {teamGames.map((gameSch) => (
                <div
                  key={gameSch.id}
                  className="rounded-2xl border border-slate-200/80 bg-surface/50 p-4 space-y-3 dark:border-slate-800 dark:bg-[#0e1721]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        {gameSch.date} · {gameSch.game?.gameType}
                        {gameSch.game?.competitionName
                          ? ` · 🏆 ${gameSch.game.competitionName}`
                          : ""}
                      </p>
                      <h3 className="text-sm font-extrabold text-primary">
                        {gameSch.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {gameSch.game && (
                        <OutcomeBadge outcome={gameSch.game.outcome} />
                      )}
                      {gameSch.game?.ourScore !== undefined && (
                        <span className="text-sm font-extrabold text-primary">
                          {gameSch.game.ourScore} : {gameSch.game.opponentScore}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {gameSch.game?.rosterStats?.map((player) => (
                      <div
                        key={player.userId}
                        className="flex flex-col gap-3 rounded-xl bg-white p-3.5 border border-slate-100 dark:border-slate-800 dark:bg-[#131d28] sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent dark:bg-secondary dark:text-[#101820]">
                            {player.userName.slice(0, 1)}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-primary">
                                {player.userName}
                              </span>
                              <StatPill
                                goals={player.goals}
                                assists={player.assists}
                              />
                            </div>
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              최근 수정:{" "}
                              {player.updatedBy === "ADMIN"
                                ? "팀 관리자"
                                : "회원 본인"}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1 rounded-lg bg-surface px-2 py-1 text-xs dark:bg-[#0d151e]">
                            <span className="font-bold text-slate-500 dark:text-slate-400 mr-1">
                              G
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                adminUpdateRosterStat(
                                  gameSch.id,
                                  player.userId,
                                  Math.max(0, player.goals - 1),
                                  player.assists,
                                  Boolean(player.verifiedByAdmin)
                                )
                              }
                              className="h-6 w-6 rounded bg-white font-bold text-primary shadow-2xs hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700"
                            >
                              −
                            </button>
                            <span className="w-5 text-center font-extrabold text-primary">
                              {player.goals}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                adminUpdateRosterStat(
                                  gameSch.id,
                                  player.userId,
                                  player.goals + 1,
                                  player.assists,
                                  Boolean(player.verifiedByAdmin)
                                )
                              }
                              className="h-6 w-6 rounded bg-accent font-bold text-white dark:bg-secondary dark:text-[#101820]"
                            >
                              +
                            </button>
                          </div>

                          <div className="flex items-center gap-1 rounded-lg bg-surface px-2 py-1 text-xs dark:bg-[#0d151e]">
                            <span className="font-bold text-slate-500 dark:text-slate-400 mr-1">
                              A
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                adminUpdateRosterStat(
                                  gameSch.id,
                                  player.userId,
                                  player.goals,
                                  Math.max(0, player.assists - 1),
                                  Boolean(player.verifiedByAdmin)
                                )
                              }
                              className="h-6 w-6 rounded bg-white font-bold text-primary shadow-2xs hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700"
                            >
                              −
                            </button>
                            <span className="w-5 text-center font-extrabold text-primary">
                              {player.assists}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                adminUpdateRosterStat(
                                  gameSch.id,
                                  player.userId,
                                  player.goals,
                                  player.assists + 1,
                                  Boolean(player.verifiedByAdmin)
                                )
                              }
                              className="h-6 w-6 rounded bg-accent font-bold text-white dark:bg-secondary dark:text-[#101820]"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              adminUpdateRosterStat(
                                gameSch.id,
                                player.userId,
                                player.goals,
                                player.assists,
                                !player.verifiedByAdmin
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                              player.verifiedByAdmin
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-300"
                            }`}
                          >
                            <CheckCircleIcon className="w-3.5 h-3.5" />
                            <span>
                              {player.verifiedByAdmin ? "검수 완료" : "검수 승인"}
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: All Team Coach Feedbacks */}
      {activeTab === "FEEDBACK" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-primary">
                팀 전체 훈련 피드백 관리 ({teamFeedbacks.length}건)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                팀 전체 인원의 훈련 피드백을 확인하고 필요한 경우 수정·삭제할 수 있습니다.
              </p>
            </div>
            <select
              aria-label="피드백 멤버 필터"
              value={feedbackMemberFilter}
              onChange={(e) => setFeedbackMemberFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs font-bold text-primary dark:border-slate-700 dark:bg-[#0d151e]"
            >
              <option value="ALL">전체 멤버</option>
              {TEAM_ROSTER_MEMBERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {teamFeedbacks.length === 0 ? (
              <p className="col-span-full py-8 text-center text-xs text-slate-400">
                표시할 훈련 피드백이 없습니다.
              </p>
            ) : (
              teamFeedbacks.map((fb) => {
                const sch = schedules.find((s) => s.id === fb.scheduleId);
                return (
                  <AdminFeedbackCard
                    key={fb.id}
                    fb={fb}
                    scheduleLabel={sch ? `${sch.date} · ${sch.title}` : undefined}
                    onUpdate={updateCoachFeedback}
                    onDelete={deleteCoachFeedback}
                  />
                );
              })
            )}
          </div>
        </section>
      )}

      {/* TAB 5: Team Notices & Tournament Participation Polls */}
      {activeTab === "NOTICES" && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-extrabold text-primary">
                팀 공지사항 · 대회 참여 투표 관리
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                대회 공지와 참여 투표를 올리면 멤버들이 마이페이지에서 투표하고, 참여 인원으로 대회 일정을 바로 등록할 수 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddNotice((v) => !v)}
              className="inline-flex items-center gap-1.5 self-start rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] sm:self-auto"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>공지 · 대회 투표 올리기</span>
            </button>
          </div>

          {showAddNotice && (
            <form
              onSubmit={handleAddNoticeSubmit}
              className="space-y-3 rounded-2xl border border-accent/30 bg-blue-50/40 p-4 dark:border-secondary/30 dark:bg-secondary/10"
            >
              {/* Notice Category Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  공지 분류 *
                </label>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { value: "GENERAL", label: "일반 공지 (내용만)" },
                      { value: "TOURNAMENT", label: "🏆 대회 안내" },
                      { value: "EVENT", label: "행사 · 친선" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => handleNoticeCategoryChange(cat.value)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                        noticeCategory === cat.value
                          ? "border-accent bg-accent text-white dark:border-secondary dark:bg-secondary dark:text-[#101820]"
                          : "border-slate-200 bg-white text-slate-600 hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e] dark:text-slate-300"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-9">
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    공지 제목 *
                  </label>
                  <input
                    type="text"
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder={
                      noticeCategory === "GENERAL"
                        ? "예: 12월 정기 대관 시간 변경 안내"
                        : noticeCategory === "TOURNAMENT"
                          ? "예: 🏆 2026 IBHL 성인 리그 참가 신청 투표"
                          : "예: 연말 팀 친선전 및 회식 참여 조사"
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                  />
                </div>
                <div className="flex items-end sm:col-span-3">
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-primary w-full dark:border-slate-700 dark:bg-[#0d151e]">
                    <input
                      type="checkbox"
                      checked={noticePinned}
                      onChange={(e) => setNoticePinned(e.target.checked)}
                    />
                    상단 고정
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  공지 내용 *
                </label>
                <textarea
                  rows={2}
                  required
                  value={noticeSummary}
                  onChange={(e) => setNoticeSummary(e.target.value)}
                  placeholder={
                    noticeCategory === "GENERAL"
                      ? "팀원들에게 전달할 공지 내용을 작성해 주세요."
                      : "대회/행사 일정, 참가비, 마감 기한 등을 작성해 주세요."
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              {/* Poll option ONLY for Tournament / Event notices */}
              {noticeCategory !== "GENERAL" && (
                <>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-primary">
                    <input
                      type="checkbox"
                      checked={includePoll}
                      onChange={(e) => setIncludePoll(e.target.checked)}
                    />
                    🗳️ 참여 여부 투표 포함 (참여 / 미정 / 불참)
                  </label>

                  {includePoll && (
                    <div className="grid gap-3 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-700 dark:bg-[#0d151e] sm:grid-cols-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">
                          {noticeCategory === "TOURNAMENT" ? "대회명" : "행사명"}
                        </label>
                        <input
                          type="text"
                          value={pollCompName}
                          onChange={(e) => setPollCompName(e.target.value)}
                          placeholder={
                            noticeCategory === "TOURNAMENT"
                              ? "예: 2026 IBHL 리그"
                              : "예: 연말 팀 친선전"
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-surface px-2.5 py-1.5 text-xs text-primary dark:border-slate-700 dark:bg-[#131d28]"
                        />
                      </div>
                      {noticeCategory === "TOURNAMENT" && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500">
                            디비전 · 부문
                          </label>
                          <input
                            type="text"
                            value={pollDivision}
                            onChange={(e) => setPollDivision(e.target.value)}
                            placeholder="예: Div 2"
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-surface px-2.5 py-1.5 text-xs text-primary dark:border-slate-700 dark:bg-[#131d28]"
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">
                          장소 · 경기장
                        </label>
                        <input
                          type="text"
                          value={pollLocation}
                          onChange={(e) => setPollLocation(e.target.value)}
                          placeholder="하남 아이스박스"
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-surface px-2.5 py-1.5 text-xs text-primary dark:border-slate-700 dark:bg-[#131d28]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">
                          투표 마감일
                        </label>
                        <input
                          type="date"
                          value={pollDeadline}
                          onChange={(e) => setPollDeadline(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-surface px-2.5 py-1.5 text-xs text-primary dark:border-slate-700 dark:bg-[#131d28]"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddNotice(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:bg-[#0d151e]"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
                >
                  공지 등록
                </button>
              </div>
            </form>
          )}

          {/* Notice Category Filter */}
          <div className="inline-flex items-center rounded-xl bg-surface p-1 dark:bg-[#0d151e]">
            {(
              [
                { value: "ALL", label: `전체 (${teamNotices.length})` },
                { value: "GENERAL", label: "일반 공지" },
                { value: "TOURNAMENT", label: "대회 안내" },
                { value: "EVENT", label: "행사 · 친선" },
              ] as const
            ).map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setNoticeCategoryFilter(f.value)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  noticeCategoryFilter === f.value
                    ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                    : "text-slate-500 hover:text-primary dark:text-slate-400"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredNotices.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                해당 분류의 공지사항이 없습니다.
              </p>
            ) : (
            filteredNotices.map((notice) => {
              const cat: NoticeCategory =
                notice.category ?? (notice.poll ? "TOURNAMENT" : "GENERAL");
              const catMeta = NOTICE_CATEGORY_META[cat];
              const poll = cat === "GENERAL" ? undefined : notice.poll;
              const goingVotes =
                poll?.votes.filter((v) => v.choice === "GOING") ?? [];
              const maybeVotes =
                poll?.votes.filter((v) => v.choice === "MAYBE") ?? [];
              const notGoingVotes =
                poll?.votes.filter((v) => v.choice === "NOT_GOING") ?? [];

              return (
                <div
                  key={notice.id}
                  className="rounded-2xl border border-slate-200/80 bg-surface/50 p-4 space-y-3 dark:border-slate-800 dark:bg-[#0e1721]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${catMeta.badgeClass}`}
                        >
                          {catMeta.label}
                        </span>
                        {notice.isPinned && (
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-accent dark:bg-secondary/20 dark:text-secondary">
                            고정
                          </span>
                        )}
                        {poll && (
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              poll.isClosed
                                ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                            }`}
                          >
                            {poll.isClosed ? "투표 마감" : `투표 중 (~${poll.deadline})`}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">
                          {notice.date} · {notice.author}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-extrabold text-primary">
                        {notice.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {notice.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      {poll && (
                        <button
                          type="button"
                          onClick={() => toggleCloseNoticePoll(notice.id)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-secondary dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-300"
                        >
                          {poll.isClosed ? "투표 재개" : "투표 마감"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteNotice(notice.id)}
                        className="text-[11px] font-bold text-rose-500 hover:underline"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  {poll && (
                    <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-2.5 dark:border-slate-700/80 dark:bg-[#131d28]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                            참여 {goingVotes.length}명
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="font-semibold text-amber-600 dark:text-amber-400">
                            미정 {maybeVotes.length}명
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="font-semibold text-rose-500">
                            불참 {notGoingVotes.length}명
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            openTournamentFromPoll({
                              teamId: effectiveTeamId,
                              competitionName: poll.competitionName,
                              division: poll.division,
                              location: poll.location,
                              participants: goingVotes.map((v) => ({
                                userId: v.userId,
                                name: v.name,
                              })),
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
                        >
                          <span>
                            🏆 참여 인원({goingVotes.length}명)으로 대회 일정 등록 →
                          </span>
                        </button>
                      </div>

                      {goingVotes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {goingVotes.map((v) => (
                            <span
                              key={v.userId}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                            >
                              ✓ {v.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
            )}
          </div>
        </section>
      )}

      <AddScheduleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultTab={modalDefaultTab}
        tournamentPrefill={tournamentPrefill}
      />
    </div>
  );
}
