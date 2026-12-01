"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useMemo, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { AddScheduleModal } from "@/components/schedule/add-schedule-modal";
import {
  ActivityTypeBadge,
  OutcomeBadge,
  StatPill,
  StatusBadge,
  TeamKindBadge,
} from "@/components/ui/badges";
import {
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MapPinIcon,
  PlusIcon,
} from "@/components/ui/icons";
import type { ActivityType, GameOutcome, HockeyScheduleItem } from "@/types/hockey";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function GameStatEditor({
  item,
  onSave,
}: {
  item: HockeyScheduleItem;
  onSave: (
    scheduleId: string,
    goals: number,
    assists: number,
    gameResult?: {
      ourScore?: number;
      opponentScore?: number;
      outcome: GameOutcome;
    }
  ) => void;
}) {
  const game = item.game!;
  const [editGoals, setEditGoals] = useState(game.myGoals);
  const [editAssists, setEditAssists] = useState(game.myAssists);
  const [editOurScore, setEditOurScore] = useState(
    game.ourScore !== undefined ? String(game.ourScore) : ""
  );
  const [editOppScore, setEditOppScore] = useState(
    game.opponentScore !== undefined ? String(game.opponentScore) : ""
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = () => {
    const ours = editOurScore === "" ? undefined : Number(editOurScore);
    const theirs = editOppScore === "" ? undefined : Number(editOppScore);
    let outcome: GameOutcome = game.outcome;
    if (ours !== undefined && theirs !== undefined) {
      outcome = ours > theirs ? "WIN" : ours < theirs ? "LOSS" : "DRAW";
    }
    onSave(item.id, editGoals, editAssists, {
      ourScore: ours,
      opponentScore: theirs,
      outcome,
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 dark:bg-amber-500/25 dark:text-amber-200">
              {game.gameType}
            </span>
            {game.competitionName && (
              <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200">
                🏆 {game.competitionName}
              </span>
            )}
          </div>
          <p className="text-xs font-extrabold text-primary">
            vs {game.opponent}
          </p>
          <div className="flex items-center gap-2">
            <OutcomeBadge outcome={game.outcome} />
            {game.ourScore !== undefined && (
              <span className="text-base font-extrabold text-primary">
                {game.ourScore} : {game.opponentScore}
              </span>
            )}
          </div>
        </div>
        <StatPill goals={editGoals} assists={editAssists} />
      </div>

      {item.teamKind === "MANAGED" && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold">
          <CheckCircleIcon
            className={`w-3.5 h-3.5 ${
              game.verifiedByAdmin
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400"
            }`}
          />
          <span
            className={
              game.verifiedByAdmin
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-amber-800 dark:text-amber-200"
            }
          >
            {game.verifiedByAdmin
              ? "팀 관리자 검수 완료된 공식 기록"
              : "본인 직접 등록 가능 (등록 후 팀 관리자 수정·검수 가능)"}
          </span>
        </div>
      )}

      {/* Score Input */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
            우리 스코어
          </label>
          <input
            type="number"
            min={0}
            max={30}
            value={editOurScore}
            onChange={(e) => setEditOurScore(e.target.value)}
            placeholder="-"
            className="mt-1 w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-primary dark:border-amber-500/30 dark:bg-[#0d151e]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
            상대 스코어
          </label>
          <input
            type="number"
            min={0}
            max={30}
            value={editOppScore}
            onChange={(e) => setEditOppScore(e.target.value)}
            placeholder="-"
            className="mt-1 w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-sm font-bold text-primary dark:border-amber-500/30 dark:bg-[#0d151e]"
          />
        </div>
      </div>

      {/* Goals / Assists Stepper */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-amber-200 bg-white p-2.5 dark:border-amber-500/30 dark:bg-[#0d151e]">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            내 골 (G)
          </p>
          <div className="mt-1 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setEditGoals((v) => Math.max(0, v - 1))}
              className="h-7 w-7 rounded-lg bg-surface font-bold text-primary hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              −
            </button>
            <span className="text-lg font-extrabold text-primary">
              {editGoals}
            </span>
            <button
              type="button"
              onClick={() => setEditGoals((v) => v + 1)}
              className="h-7 w-7 rounded-lg bg-[#101820] font-bold text-white hover:bg-slate-800 dark:bg-secondary dark:text-[#101820]"
            >
              +
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-white p-2.5 dark:border-amber-500/30 dark:bg-[#0d151e]">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            내 어시스트 (A)
          </p>
          <div className="mt-1 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setEditAssists((v) => Math.max(0, v - 1))}
              className="h-7 w-7 rounded-lg bg-surface font-bold text-primary hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              −
            </button>
            <span className="text-lg font-extrabold text-primary">
              {editAssists}
            </span>
            <button
              type="button"
              onClick={() => setEditAssists((v) => v + 1)}
              className="h-7 w-7 rounded-lg bg-[#101820] font-bold text-white hover:bg-slate-800 dark:bg-secondary dark:text-[#101820]"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="w-full rounded-xl bg-[#101820] py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
      >
        {savedFeedback
          ? "✓ 내 골·어시스트 기록이 저장되었습니다!"
          : "내 골·어시스트 기록 저장"}
      </button>
    </div>
  );
}

function YoutubeReplayBox({
  scheduleId,
  youtubeUrl,
  isTeamAdmin,
  onSave,
}: {
  scheduleId: string;
  youtubeUrl?: string;
  isTeamAdmin: boolean;
  onSave: (scheduleId: string, url: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [urlInput, setUrlInput] = useState(youtubeUrl ?? "");

  if (!youtubeUrl && !isTeamAdmin) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(scheduleId, urlInput);
    setEditing(false);
  };

  return (
    <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-3.5 space-y-2.5 dark:border-rose-500/30 dark:bg-rose-500/10">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-7 items-center justify-center rounded-md bg-rose-600 text-[10px] font-bold text-white">
            ▶
          </span>
          <p className="text-xs font-extrabold text-primary">
            훈련 · 경기 영상 다시보기 (YouTube)
          </p>
        </div>

        {isTeamAdmin && !editing && (
          <button
            type="button"
            onClick={() => {
              setUrlInput(youtubeUrl ?? "");
              setEditing(true);
            }}
            className="text-[11px] font-bold text-rose-600 hover:underline dark:text-rose-400"
          >
            {youtubeUrl ? "링크 수정" : "+ 링크 첨부"}
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://youtu.be/... 또는 https://www.youtube.com/watch?v=..."
            className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-primary placeholder:text-slate-400 focus:border-rose-400 focus:outline-none dark:border-rose-500/30 dark:bg-[#0d151e]"
          />
          <div className="flex items-center justify-end gap-2">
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
                링크 삭제
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-xs font-semibold text-slate-400 hover:text-primary"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
            >
              저장
            </button>
          </div>
        </form>
      ) : youtubeUrl ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5 dark:bg-[#0d151e]">
          <p className="min-w-0 flex-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
            {youtubeUrl}
          </p>
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700"
          >
            <span>YouTube에서 보기</span>
            <span>↗</span>
          </a>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          첨부된 링크가 없습니다.
        </p>
      )}
    </div>
  );
}

function ScheduleContent() {
  const searchParams = useSearchParams();
  const {
    user,
    teams,
    schedules,
    feedbacks,
    getRolesForTeam,
    canWriteFeedbackForTeam,
    canViewAllFeedbackForTeam,
    toggleAttendance,
    setScheduleRsvp,
    updateMyGameStats,
    updateScheduleYoutubeUrl,
    deleteSchedule,
  } = useHockey();

  const [viewMode, setViewMode] = useState<"MONTH" | "LIST">("MONTH");
  const [teamFilter, setTeamFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | ActivityType>("ALL");
  const [participationFilter, setParticipationFilter] = useState<
    "ALL" | "MY_ACTIVE" | "GOING" | "ATTENDED"
  >("ALL");
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed (11 = December)
  const [selectedId, setSelectedId] = useState<string>(
    () =>
      searchParams.get("selected") ??
      schedules.find((s) => s.id === "sch-5")?.id ??
      schedules[0]?.id ??
      ""
  );
  const [modalOpen, setModalOpen] = useState(
    () => searchParams.get("new") === "1"
  );
  const [modalDate, setModalDate] = useState<string>("2026-12-16");
  const [modalActivityType, setModalActivityType] =
    useState<ActivityType>("TRAINING");

  const openAddModalForDate = (
    dateStr: string,
    defaultType: ActivityType = "TRAINING"
  ) => {
    setModalDate(dateStr);
    setModalActivityType(defaultType);
    setModalOpen(true);
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goTodayMonth = () => {
    setViewYear(2026);
    setViewMonth(11);
  };

  const hasActiveFilter =
    teamFilter !== "ALL" ||
    typeFilter !== "ALL" ||
    participationFilter !== "ALL";

  const filteredSchedules = useMemo(() => {
    return schedules.filter((item) => {
      if (teamFilter !== "ALL" && item.teamId !== teamFilter) return false;
      if (typeFilter !== "ALL" && item.activityType !== typeFilter) return false;

      const isAttended = item.status === "ATTENDED";
      const isGoing =
        item.teamKind === "MANAGED"
          ? item.myRsvp === "GOING"
          : item.status === "UPCOMING" || item.status === "ATTENDED";

      if (participationFilter === "MY_ACTIVE" && !isAttended && !isGoing) {
        return false;
      }
      if (participationFilter === "GOING" && (!isGoing || isAttended)) {
        return false;
      }
      if (participationFilter === "ATTENDED" && !isAttended) {
        return false;
      }
      return true;
    });
  }, [schedules, teamFilter, typeFilter, participationFilter]);

  const selectedItem: HockeyScheduleItem | undefined =
    schedules.find((s) => s.id === selectedId) ?? filteredSchedules[0];

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const mm = String(viewMonth + 1).padStart(2, "0");

    const cells: Array<{ day: number | null; dateStr?: string }> = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null });
    }
    for (let d = 1; d <= totalDays; d++) {
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, dateStr: `${viewYear}-${mm}-${dd}` });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const teamColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    teams.forEach((t) => {
      map[t.id] = t.color;
    });
    return map;
  }, [teams]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">스케줄</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            캘린더 날짜를 클릭하면 훈련·경기 일정을 바로 추가할 수 있고, 경기 클릭 시 본인 골·어시스트를 입력할 수 있습니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#131d28]">
            <button
              type="button"
              onClick={() => setViewMode("MONTH")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                viewMode === "MONTH"
                  ? "bg-accent text-white dark:bg-secondary dark:text-[#101820]"
                  : "text-slate-600 hover:text-primary dark:text-slate-300"
              }`}
            >
              월간
            </button>
            <button
              type="button"
              onClick={() => setViewMode("LIST")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                viewMode === "LIST"
                  ? "bg-accent text-white dark:bg-secondary dark:text-[#101820]"
                  : "text-slate-600 hover:text-primary dark:text-slate-300"
              }`}
            >
              목록
            </button>
          </div>
          <button
            type="button"
            onClick={() => openAddModalForDate("2026-12-16", "TRAINING")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#101820] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-slate-800 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2] sm:text-sm"
          >
            <PlusIcon className="w-4 h-4" />
            <span>일정·경기 등록</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="팀 필터"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className={`h-8 rounded-lg border px-2.5 text-xs font-semibold transition focus:border-accent focus:outline-none ${
              teamFilter !== "ALL"
                ? "border-accent/50 bg-accent/10 text-accent dark:border-secondary/50 dark:bg-secondary/15 dark:text-secondary"
                : "border-slate-200 bg-surface text-primary dark:border-slate-700 dark:bg-[#0d151e]"
            }`}
          >
            <option value="ALL">전체 팀</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            aria-label="일정 유형 필터"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as "ALL" | ActivityType)
            }
            className={`h-8 rounded-lg border px-2.5 text-xs font-semibold transition focus:border-accent focus:outline-none ${
              typeFilter !== "ALL"
                ? "border-accent/50 bg-accent/10 text-accent dark:border-secondary/50 dark:bg-secondary/15 dark:text-secondary"
                : "border-slate-200 bg-surface text-primary dark:border-slate-700 dark:bg-[#0d151e]"
            }`}
          >
            <option value="ALL">전체 유형</option>
            <option value="TRAINING">팀 훈련</option>
            <option value="GAME">경기</option>
            <option value="PRACTICE">개인 연습</option>
            <option value="GUEST">게스트</option>
          </select>

          <div className="hidden h-4 w-px bg-slate-200 dark:bg-slate-700 sm:block" />

          <div className="inline-flex items-center rounded-lg bg-surface p-0.5 dark:bg-[#0d151e]">
            {(
              [
                { value: "ALL", label: "전체" },
                { value: "MY_ACTIVE", label: "신청 · 참석" },
                { value: "GOING", label: "참가 신청" },
                { value: "ATTENDED", label: "참석 완료" },
              ] as const
            ).map((pf) => (
              <button
                key={pf.value}
                type="button"
                onClick={() => setParticipationFilter(pf.value)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  participationFilter === pf.value
                    ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                    : "text-slate-500 hover:text-primary dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {pf.label}
              </button>
            ))}
          </div>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => {
              setTeamFilter("ALL");
              setTypeFilter("ALL");
              setParticipationFilter("ALL");
            }}
            className="text-xs font-semibold text-slate-400 transition hover:text-primary dark:hover:text-slate-200"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* Main Split: Calendar/List + Detail & Goal/Assist Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          {viewMode === "MONTH" ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrevMonth}
                    aria-label="이전 달"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ChevronLeftIcon className="w-4 h-4" />
                  </button>
                  <h2 className="min-w-[106px] text-center text-base font-extrabold text-primary">
                    {viewYear}년 {viewMonth + 1}월
                  </h2>
                  <button
                    type="button"
                    onClick={goNextMonth}
                    aria-label="다음 달"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ChevronRightIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goTodayMonth}
                    className="ml-1 rounded-lg bg-surface px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-200/70 dark:bg-[#1b2735] dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    오늘
                  </button>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    경기
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                    공식 팀
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
                    외부 팀
                  </span>
                </div>
              </div>

              <p className="mb-3 rounded-xl bg-surface/80 px-3 py-2 text-[11px] font-medium text-slate-500 dark:bg-[#0d151e] dark:text-slate-400">
                💡 원하는 날짜 칸(또는 <span className="font-bold text-primary">+</span> 버튼)을 클릭하면 해당 날짜로 <strong className="text-primary">훈련·경기 일정</strong>을 바로 등록할 수 있습니다.
              </p>

              <div className="grid grid-cols-7 border-b border-slate-100 pb-2 text-center text-xs font-bold text-slate-400 dark:border-slate-800">
                {WEEKDAYS.map((day, idx) => (
                  <div
                    key={day}
                    className={
                      idx === 0
                        ? "text-rose-500 dark:text-rose-400"
                        : idx === 6
                          ? "text-blue-500 dark:text-blue-400"
                          : ""
                    }
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-1.5">
                {calendarCells.map((cell, idx) => {
                  if (!cell.day || !cell.dateStr) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="min-h-[76px] sm:min-h-[92px]"
                      />
                    );
                  }
                  const dateStr = cell.dateStr;
                  const dayItems = filteredSchedules.filter(
                    (s) => s.date === dateStr
                  );
                  const isToday = dateStr === "2026-12-01";
                  const hasSelected = dayItems.some(
                    (i) => i.id === selectedItem?.id
                  );

                  return (
                    <div
                      key={dateStr}
                      onClick={() => openAddModalForDate(dateStr, "TRAINING")}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openAddModalForDate(dateStr, "TRAINING");
                        }
                      }}
                      title={`${dateStr} 훈련·경기 일정 추가`}
                      className={`group min-h-[76px] sm:min-h-[92px] cursor-pointer rounded-xl border p-1 sm:p-1.5 transition ${
                        hasSelected
                          ? "border-accent bg-blue-50/40 dark:border-secondary dark:bg-secondary/10"
                          : "border-slate-100 bg-surface/40 hover:border-secondary/80 hover:bg-blue-50/30 dark:border-slate-800 dark:bg-[#0e1721] dark:hover:border-secondary/60 dark:hover:bg-[#172534]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                            isToday
                              ? "bg-[#101820] text-white dark:bg-secondary dark:text-[#101820]"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {cell.day}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openAddModalForDate(dateStr, "TRAINING");
                          }}
                          aria-label={`${dateStr} 일정 추가`}
                          className="flex h-5 w-5 items-center justify-center rounded-md text-xs font-bold text-slate-400 opacity-60 transition group-hover:bg-accent/15 group-hover:text-accent group-hover:opacity-100 dark:group-hover:bg-secondary/20 dark:group-hover:text-secondary"
                        >
                          +
                        </button>
                      </div>

                      <div className="mt-1 space-y-1">
                        {dayItems.map((ev) => {
                          const isGame = ev.activityType === "GAME";
                          const isSelected = ev.id === selectedItem?.id;
                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedId(ev.id);
                              }}
                              className={`block w-full truncate rounded-md px-1.5 py-0.5 text-left text-[10px] font-bold transition ${
                                isGame
                                  ? "bg-amber-400/95 text-[#101820]"
                                  : "text-white"
                              } ${
                                isSelected
                                  ? "ring-2 ring-primary ring-offset-1 dark:ring-secondary dark:ring-offset-[#131d28]"
                                  : "opacity-90 hover:opacity-100"
                              }`}
                              style={
                                isGame
                                  ? undefined
                                  : {
                                      backgroundColor:
                                        teamColorMap[ev.teamId] ?? "#2563EB",
                                    }
                              }
                            >
                              {isGame
                                ? `🏒 ${ev.game?.opponent ?? "경기"}`
                                : `${ev.teamKind === "MANAGED" && ev.myRsvp === "UNDECIDED" ? "• " : ""}${ev.teamName}`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
              {filteredSchedules.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  조건에 맞는 일정이 없습니다. 새 훈련이나 경기를 등록해 보세요!
                </p>
              ) : (
                filteredSchedules.map((item) => {
                  const isSelected = item.id === selectedItem?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? "border-accent bg-blue-50/40 shadow-xs dark:border-secondary dark:bg-secondary/10"
                          : "border-slate-100 bg-surface/60 hover:bg-white dark:border-slate-800 dark:bg-[#0e1721] dark:hover:bg-[#182433]"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-extrabold text-primary">
                            {item.date} ({item.startTime})
                          </span>
                          <ActivityTypeBadge type={item.activityType} />
                          <TeamKindBadge kind={item.teamKind} />
                        </div>
                        <p className="truncate text-sm font-bold text-primary">
                          {item.teamName} · {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.location}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <StatusBadge status={item.status} />
                        {item.game && item.game.outcome !== "PENDING" && (
                          <StatPill
                            goals={item.game.myGoals}
                            assists={item.game.myAssists}
                          />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Right Detail Panel */}
        <aside className="lg:col-span-5 xl:col-span-4">
          {selectedItem ? (
            <div className="sticky top-20 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4 dark:border-slate-800 dark:bg-[#131d28]">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ActivityTypeBadge type={selectedItem.activityType} />
                    <TeamKindBadge kind={selectedItem.teamKind} />
                  </div>
                  <h2 className="text-lg font-extrabold text-primary">
                    {selectedItem.title}
                  </h2>
                  <p className="text-xs font-bold text-accent">
                    {selectedItem.teamName}
                  </p>
                </div>
                <StatusBadge status={selectedItem.status} />
              </div>

              <div className="space-y-2 rounded-xl bg-surface p-3.5 text-xs text-slate-600 dark:bg-[#0d151e] dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <ClockIcon className="w-4 h-4 shrink-0 text-slate-400" />
                  <span className="font-semibold text-primary">
                    {selectedItem.date} · {selectedItem.startTime} ~{" "}
                    {selectedItem.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPinIcon className="w-4 h-4 shrink-0 text-slate-400" />
                  <span>{selectedItem.location}</span>
                </div>
                {selectedItem.coachName && (
                  <div className="flex items-center gap-2">
                    <span className="w-4 text-center text-sm">👨‍🏫</span>
                    <span>
                      <strong className="text-primary">담당 지도진:</strong>{" "}
                      {selectedItem.coachName}
                    </span>
                  </div>
                )}
                {selectedItem.memo && (
                  <p className="border-t border-slate-200/70 pt-2 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    {selectedItem.memo}
                  </p>
                )}
              </div>

              {/* Official Schedule RSVP (참가 신청 / 불참) */}
              {selectedItem.teamKind === "MANAGED" && (
                <div className="rounded-2xl border border-slate-200/80 bg-surface/60 p-3.5 space-y-2.5 dark:border-slate-800 dark:bg-[#0d151e]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-primary">
                      내 참가 여부 신청
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        selectedItem.myRsvp === "GOING"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : selectedItem.myRsvp === "NOT_GOING"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                      }`}
                    >
                      {selectedItem.myRsvp === "GOING"
                        ? "참가 신청 완료"
                        : selectedItem.myRsvp === "NOT_GOING"
                          ? "불참"
                          : "미응답"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setScheduleRsvp(selectedItem.id, "GOING")}
                      className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                        selectedItem.myRsvp === "GOING"
                          ? "border-emerald-500 bg-emerald-600 text-white shadow-2xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-200"
                      }`}
                    >
                      ✓ 참가 신청
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScheduleRsvp(selectedItem.id, "NOT_GOING")
                      }
                      className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                        selectedItem.myRsvp === "NOT_GOING"
                          ? "border-rose-500 bg-rose-500 text-white shadow-2xs"
                          : "border-slate-200 bg-white text-slate-600 hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-300"
                      }`}
                    >
                      ✕ 불참
                    </button>
                  </div>
                </div>
              )}

              {/* Training Curriculum / Class Content */}
              {selectedItem.curriculum && selectedItem.curriculum.length > 0 && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 space-y-2 dark:border-slate-800 dark:bg-[#0e1721]">
                  <p className="text-xs font-extrabold text-primary">
                    🏒 수업 내용 · 훈련 커리큘럼
                  </p>
                  <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {selectedItem.curriculum.map((stepText, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-secondary/25 text-[10px] font-extrabold text-[#235474] dark:text-secondary">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{stepText}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Training / Game YouTube Replay Link */}
              <YoutubeReplayBox
                key={`${selectedItem.id}-${selectedItem.youtubeUrl ?? ""}`}
                scheduleId={selectedItem.id}
                youtubeUrl={selectedItem.youtubeUrl}
                isTeamAdmin={
                  selectedItem.teamKind === "PERSONAL" ||
                  getRolesForTeam(selectedItem.teamId).includes("TEAM_ADMIN")
                }
                onSave={updateScheduleYoutubeUrl}
              />

              {/* Attending Team Roster */}
              {selectedItem.participants && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 space-y-2.5 dark:border-slate-800 dark:bg-[#0e1721]">
                  {(() => {
                    const going = selectedItem.participants.filter(
                      (p) => p.rsvpStatus === "GOING"
                    );
                    const notGoing = selectedItem.participants.filter(
                      (p) => p.rsvpStatus === "NOT_GOING"
                    );
                    const cap = selectedItem.capacity ?? 24;
                    const pct = Math.min(100, Math.round((going.length / cap) * 100));
                    return (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-primary">
                            👥 참석 인원 ({going.length} / {cap}명)
                          </span>
                          {notGoing.length > 0 && (
                            <span className="text-[11px] text-slate-400">
                              불참 {notGoing.length}명
                            </span>
                          )}
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {going.map((p) => {
                            const isMe = p.userId === user.id;
                            return (
                              <span
                                key={p.userId}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                                  isMe
                                    ? "border-accent bg-blue-50 text-accent dark:border-secondary dark:bg-secondary/20 dark:text-secondary"
                                    : "border-slate-200 bg-surface text-primary dark:border-slate-700 dark:bg-[#131d28]"
                                }`}
                              >
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#101820] text-[9px] font-bold text-white dark:bg-secondary dark:text-[#101820]">
                                  {p.name.slice(0, 1)}
                                </span>
                                <span>
                                  {p.name}
                                  {isMe ? " (나)" : ""}
                                </span>
                              </span>
                            );
                          })}
                        </div>
                        {notGoing.length > 0 && (
                          <p className="text-[11px] text-slate-400">
                            불참:{" "}
                            {notGoing.map((p) => p.name).join(", ")}
                          </p>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}

              {selectedItem.activityType === "GAME" && selectedItem.game && (
                <GameStatEditor
                  key={`${selectedItem.id}-${selectedItem.game.myGoals}-${selectedItem.game.myAssists}-${selectedItem.game.verifiedByAdmin}`}
                  item={selectedItem}
                  onSave={updateMyGameStats}
                />
              )}

              {/* Coach Feedback for this schedule (Derived from team membership roles) */}
              {(() => {
                const canWriteFeedback = canWriteFeedbackForTeam(
                  selectedItem.teamId
                );
                const canViewAllFeedback = canViewAllFeedbackForTeam(
                  selectedItem.teamId
                );
                const itemFeedbacks = feedbacks.filter((fb) => {
                  if (fb.scheduleId !== selectedItem.id) return false;
                  return canViewAllFeedback ? true : fb.memberId === user.id;
                });

                if (itemFeedbacks.length === 0) {
                  return selectedItem.teamKind === "MANAGED" ? (
                    <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-200 px-3.5 py-2.5 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      <span>
                        {canViewAllFeedback
                          ? "이 일정에 아직 등록된 피드백이 없습니다."
                          : "아직 코치 피드백이 등록되지 않았습니다."}
                      </span>
                      {canWriteFeedback && (
                        <Link
                          href={`/coach?schedule=${selectedItem.id}`}
                          className="font-bold text-accent hover:underline"
                        >
                          + 피드백 등록 →
                        </Link>
                      )}
                    </div>
                  ) : null;
                }

                return (
                  <div className="space-y-2 rounded-2xl border border-sky-200/80 bg-sky-50/70 p-3.5 dark:border-sky-500/30 dark:bg-sky-500/10">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-extrabold text-sky-900 dark:text-sky-300">
                        📋{" "}
                        {canViewAllFeedback
                          ? `팀원 코치 피드백 (${itemFeedbacks.length})`
                          : `내 코치 피드백 (${itemFeedbacks.length})`}
                      </p>
                      <Link
                        href={`/coach?schedule=${selectedItem.id}`}
                        className="text-[11px] font-bold text-accent hover:underline"
                      >
                        {canWriteFeedback ? "+ 인원별 등록" : "전체 보기"}
                      </Link>
                    </div>
                    {itemFeedbacks.map((fb) => (
                      <div
                        key={fb.id}
                        className="rounded-xl bg-white p-3 text-xs space-y-1.5 dark:bg-[#0d151e]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-primary">
                            {canViewAllFeedback ? `[${fb.memberName}] ` : ""}
                            {fb.coachName} · {fb.category}
                          </span>
                          <span className="text-amber-500 font-bold">
                            {"★".repeat(fb.rating)}
                          </span>
                        </div>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                          {fb.comment}
                        </p>
                        {fb.nextDrill && (
                          <p className="rounded-lg bg-surface px-2.5 py-1.5 text-[11px] dark:bg-[#131d28]">
                            <strong className="text-accent">추천 드릴:</strong>{" "}
                            {fb.nextDrill}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toggleAttendance(selectedItem.id)}
                  className="flex-1 rounded-xl bg-accent py-2.5 text-xs font-bold text-white transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
                >
                  {selectedItem.status === "ATTENDED"
                    ? "출석 완료 취소"
                    : "출석 체크 완료 (+1회)"}
                </button>

                {selectedItem.teamKind === "PERSONAL" && (
                  <button
                    type="button"
                    onClick={() => deleteSchedule(selectedItem.id)}
                    className="rounded-xl border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    삭제
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-400">
              일정을 선택하면 상세 정보와 경기 골·어시스트 입력창이 표시됩니다.
            </div>
          )}
        </aside>
      </div>

      <AddScheduleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDate={modalDate}
        defaultActivityType={modalActivityType}
        onCreated={(item) => setSelectedId(item.id)}
      />
    </div>
  );
}

export default function SchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 dark:bg-[#131d28] dark:text-slate-400">
          일정을 불러오는 중입니다...
        </div>
      }
    >
      <ScheduleContent />
    </Suspense>
  );
}
