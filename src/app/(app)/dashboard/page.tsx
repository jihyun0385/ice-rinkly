"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useMemo, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { AddScheduleModal } from "@/components/schedule/add-schedule-modal";
import { MyTeamsSection } from "@/components/teams/my-teams-section";
import { SESSIONS_PER_LEVEL } from "@/lib/level";
import {
  ActivityTypeBadge,
  OutcomeBadge,
  StatPill,
  StatusBadge,
  TeamKindBadge,
} from "@/components/ui/badges";
import {
  CalendarIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MapPinIcon,
  PlusIcon,
  TeamsIcon,
  TrophyIcon,
} from "@/components/ui/icons";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function formatKoreanDate(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00`);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
}

function DashboardInner({
  initialTab,
}: {
  initialTab: "OVERVIEW" | "TEAMS";
}) {
  const {
    user,
    primaryTeam,
    teams,
    schedules,
    feedbacks,
    notices,
    summary,
    levelProgress,
    toggleAttendance,
  } = useHockey();

  const [myTab, setMyTab] = useState<"OVERVIEW" | "TEAMS">(initialTab);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState("2026-12-16");
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed (11 = December)
  const [selectedDate, setSelectedDate] = useState("2026-12-14");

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

  const selectedDaySchedules = useMemo(
    () =>
      schedules
        .filter((s) => s.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [schedules, selectedDate]
  );

  const recentGames = useMemo(
    () =>
      schedules
        .filter((s) => s.activityType === "GAME" && s.game)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 4),
    [schedules]
  );

  const myRecentFeedbacks = useMemo(
    () => feedbacks.filter((fb) => fb.memberId === user.id).slice(0, 2),
    [feedbacks, user.id]
  );

  const topNotices = useMemo(
    () =>
      [...notices]
        .sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return b.date.localeCompare(a.date);
        })
        .slice(0, 3),
    [notices]
  );

  const openModalWithDate = (dateStr: string) => {
    setModalDate(dateStr);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">
            안녕하세요, {user.name}님!
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {primaryTeam ? `${primaryTeam.name} · ` : ""}
            {levelProgress.tier.emoji} Lv.{levelProgress.level}{" "}
            {levelProgress.tier.name} · 나의 하키 일정과 팀 현황을 한눈에 확인하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openModalWithDate(selectedDate)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2] sm:text-sm"
          >
            <PlusIcon className="w-4 h-4" />
            <span>일정 · 경기 등록</span>
          </button>
          <Link
            href="/schedule"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-primary transition hover:bg-surface dark:border-slate-700 dark:bg-[#131d28] dark:hover:bg-slate-800 sm:text-sm"
          >
            <span>전체 스케줄</span>
          </Link>
        </div>
      </div>

      {/* My Page Section Switcher */}
      <div className="inline-flex rounded-2xl border border-slate-200/80 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
        <button
          type="button"
          onClick={() => setMyTab("OVERVIEW")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
            myTab === "OVERVIEW"
              ? "bg-accent text-white shadow-2xs dark:bg-secondary dark:text-[#101820]"
              : "text-slate-600 hover:text-primary dark:text-slate-300"
          }`}
        >
          활동 요약
        </button>
        <button
          type="button"
          onClick={() => setMyTab("TEAMS")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
            myTab === "TEAMS"
              ? "bg-accent text-white shadow-2xs dark:bg-secondary dark:text-[#101820]"
              : "text-slate-600 hover:text-primary dark:text-slate-300"
          }`}
        >
          나의 팀 ({teams.length})
        </button>
      </div>

      {myTab === "TEAMS" ? (
        <MyTeamsSection embedded />
      ) : (
        <>

      {/* 4 Summary Stat Cards */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              총 누적 활동
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-accent dark:bg-blue-500/15">
              <CheckCircleIcon className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">
            {summary.totalActivities}
            <span className="ml-0.5 text-sm font-semibold text-slate-400">회</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            공식 {summary.managedAttendedTotal}회 · 개인{" "}
            {summary.personalAttendedTotal}회
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              이번 달 운동
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <CalendarIcon className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">
            {summary.thisMonthActivities}
            <span className="ml-0.5 text-sm font-semibold text-slate-400">회</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            2026년 12월 완료 기준
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMyTab("TEAMS")}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-secondary dark:border-slate-800 dark:bg-[#131d28] sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              소속·등록 팀
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <TeamsIcon className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">
            {summary.teamCount}
            <span className="ml-0.5 text-sm font-semibold text-slate-400">개</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            공식 팀 {teams.filter((t) => t.kind === "MANAGED").length} · 외부 팀{" "}
            {teams.filter((t) => t.kind === "PERSONAL").length}
          </p>
        </button>

        <Link
          href="/stats"
          className="group rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/90 to-sky-50/80 p-4 text-primary shadow-xs transition hover:border-accent/50 hover:shadow-sm dark:border-secondary/35 dark:from-[#132234] dark:to-[#1a2f45] dark:text-white sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-accent dark:text-secondary">
              경기 골 · 어시스트
            </span>
            <span className="rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-bold text-accent dark:bg-white/10 dark:text-secondary">
              {summary.gamesPlayed}경기
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-primary dark:text-white sm:text-3xl">
            {summary.totalGoals}
            <span className="mx-1 text-sm font-semibold text-amber-600 dark:text-amber-300">
              G
            </span>
            <span className="mx-0.5 text-slate-400">·</span>
            {summary.totalAssists}
            <span className="ml-1 text-sm font-semibold text-accent dark:text-secondary">
              A
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-300">
            누적 출전 {summary.gamesPlayed}경기 기록
          </p>
        </Link>
      </section>

      {/* Attendance Level Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface text-3xl shadow-2xs dark:bg-[#0e1721]">
              {levelProgress.tier.emoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-lg bg-accent px-2.5 py-0.5 text-xs font-extrabold text-white dark:bg-secondary dark:text-[#101820]">
                  Lv.{levelProgress.level}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${levelProgress.tier.badgeColor}`}
                >
                  {levelProgress.tier.name}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  누적 {levelProgress.totalSessions}회
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                다음 레벨(<strong>Lv.{levelProgress.level + 1}</strong>)까지{" "}
                <strong className="text-accent dark:text-secondary">
                  {levelProgress.remainingSessions}회
                </strong>{" "}
                남음 · {SESSIONS_PER_LEVEL}회 출석할 때마다 레벨업!
              </p>
            </div>
          </div>

          <Link
            href="/stats#level-roadmap"
            className="inline-flex items-center gap-1 self-start rounded-xl border border-slate-200 bg-surface px-3.5 py-2 text-xs font-bold text-primary transition hover:border-secondary dark:border-slate-700 dark:bg-[#0e1721] md:self-center"
          >
            <span>티어 · 뱃지 보기</span>
            <ChevronRightIcon className="w-4 h-4" />
          </Link>
        </div>

        {/* 5-Session Progress Bar */}
        <div className="mt-4">
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: levelProgress.nextLevelSessions }).map(
              (_, idx) => {
                const filled = idx < levelProgress.currentLevelSessions;
                return (
                  <div
                    key={idx}
                    className={`flex h-8 items-center justify-center rounded-xl border text-xs font-extrabold transition-all ${
                      filled
                        ? "border-transparent bg-accent text-white shadow-2xs dark:bg-secondary dark:text-[#101820]"
                        : "border-dashed border-slate-200 bg-surface/60 text-slate-400 dark:border-slate-700 dark:bg-[#0e1721] dark:text-slate-600"
                    }`}
                  >
                    {filled ? "✓ 완료" : `${idx + 1}회`}
                  </div>
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* Main Split: Calendar Hockey Schedule (Left) + Recent Games / Feedback / Notices (Right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Calendar-style Hockey Schedule */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-primary">
                나의 하키 일정
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                날짜를 클릭하면 해당 날짜의 훈련·경기 일정을 확인할 수 있습니다.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="이전 달"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
              <span className="min-w-[92px] text-center text-sm font-extrabold text-primary">
                {viewYear}년 {viewMonth + 1}월
              </span>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="다음 달"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mini Month Calendar Grid */}
          <div className="mt-4">
            <div className="grid grid-cols-7 border-b border-slate-100 pb-2 text-center text-[11px] font-bold text-slate-400 dark:border-slate-800">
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

            <div className="mt-2 grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.dateStr) {
                  return <div key={`empty-${idx}`} className="h-16 sm:h-18" />;
                }
                const dayItems = schedules.filter((s) => s.date === cell.dateStr);
                const isSelected = selectedDate === cell.dateStr;
                const isToday = cell.dateStr === "2026-12-01";

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateStr!)}
                    className={`flex h-16 flex-col items-start justify-between rounded-xl border p-1.5 text-left transition sm:h-18 ${
                      isSelected
                        ? "border-accent bg-blue-50/70 ring-1 ring-accent/30 dark:border-secondary dark:bg-secondary/15 dark:ring-secondary/30"
                        : "border-slate-100 bg-surface/40 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0e1721] dark:hover:border-slate-700"
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                        isToday
                          ? "bg-accent text-white dark:bg-secondary dark:text-[#101820]"
                          : "text-primary"
                      }`}
                    >
                      {cell.day}
                    </span>

                    {dayItems.length > 0 && (
                      <div className="w-full space-y-0.5 overflow-hidden">
                        {dayItems.slice(0, 2).map((item) => {
                          const dotColor =
                            item.activityType === "GAME"
                              ? "bg-amber-400"
                              : item.teamKind === "MANAGED"
                                ? "bg-blue-600 dark:bg-sky-400"
                                : "bg-teal-500";
                          return (
                            <div
                              key={item.id}
                              className="flex items-center gap-1 truncate text-[10px] font-semibold text-primary"
                            >
                              <span
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`}
                              />
                              <span className="truncate">{item.title}</span>
                            </div>
                          );
                        })}
                        {dayItems.length > 2 && (
                          <span className="block text-[9px] font-bold text-slate-400">
                            +{dayItems.length - 2}건
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Schedule Details */}
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-primary">
                {formatKoreanDate(selectedDate)} 일정 ({selectedDaySchedules.length}건)
              </p>
              <button
                type="button"
                onClick={() => openModalWithDate(selectedDate)}
                className="text-xs font-bold text-accent hover:underline dark:text-secondary"
              >
                + 이 날짜에 일정 추가
              </button>
            </div>

            <div className="mt-2.5 space-y-2">
              {selectedDaySchedules.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400 dark:border-slate-700">
                  선택한 날짜에 등록된 하키 일정이 없습니다.
                </p>
              ) : (
                selectedDaySchedules.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-slate-100 bg-surface/70 p-3.5 dark:border-slate-800 dark:bg-[#0e1721] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <TeamKindBadge kind={item.teamKind} />
                        <ActivityTypeBadge type={item.activityType} />
                        <StatusBadge status={item.status} />
                      </div>
                      <Link
                        href={`/schedule?selected=${item.id}`}
                        className="block truncate text-sm font-bold text-primary hover:text-accent hover:underline"
                      >
                        {item.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <ClockIcon className="w-3.5 h-3.5" />
                          {item.startTime}~{item.endTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPinIcon className="w-3.5 h-3.5" />
                          {item.location}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleAttendance(item.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-primary transition hover:border-accent hover:text-accent dark:border-slate-700 dark:bg-[#131d28] dark:hover:border-secondary dark:hover:text-secondary"
                      >
                        {item.status === "ATTENDED" ? "출석 취소" : "출석 완료"}
                      </button>
                      <Link
                        href={`/schedule?selected=${item.id}`}
                        className="rounded-lg bg-accent/10 px-2.5 py-1.5 text-[11px] font-bold text-accent hover:bg-accent/15 dark:bg-secondary/15 dark:text-secondary"
                      >
                        상세 →
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Right: Recent Games + Coach Feedback + Notice Strip */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recent Games & Goal/Assist */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrophyIcon className="w-4 h-4 text-amber-500" />
                <h2 className="text-base font-extrabold text-primary">
                  최근 경기 · 내 기록
                </h2>
              </div>
              <Link
                href="/stats"
                className="text-xs font-bold text-accent hover:underline dark:text-secondary"
              >
                전체 스탯 →
              </Link>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {recentGames.map((gameItem) => (
                <Link
                  key={gameItem.id}
                  href={`/schedule?selected=${gameItem.id}`}
                  className="block rounded-xl border border-slate-100 bg-surface/70 p-3 transition hover:border-secondary hover:bg-white dark:border-slate-800 dark:bg-[#0e1721] dark:hover:bg-[#172433]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {gameItem.date} · {gameItem.teamName}
                    </span>
                    {gameItem.game && (
                      <OutcomeBadge outcome={gameItem.game.outcome} />
                    )}
                  </div>
                  {gameItem.game && (
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        {gameItem.game.gameType}
                      </span>
                      {gameItem.game.competitionName && (
                        <span className="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {gameItem.game.competitionName}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-primary">
                      vs {gameItem.game?.opponent}
                      {gameItem.game?.outcome !== "PENDING" && (
                        <span className="ml-1.5 font-semibold text-slate-500 dark:text-slate-400">
                          ({gameItem.game?.ourScore}:{gameItem.game?.opponentScore})
                        </span>
                      )}
                    </p>
                    {gameItem.game && gameItem.game.outcome !== "PENDING" ? (
                      <StatPill
                        goals={gameItem.game.myGoals}
                        assists={gameItem.game.myAssists}
                      />
                    ) : (
                      <span className="text-[11px] font-semibold text-accent dark:text-secondary">
                        예정 경기 →
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Recent Training Feedback */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-primary">
                최근 훈련 피드백
              </h2>
              <Link
                href="/coach"
                className="text-xs font-bold text-accent hover:underline dark:text-secondary"
              >
                전체 보기 →
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {myRecentFeedbacks.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  아직 받은 훈련 피드백이 없습니다.
                </p>
              ) : (
                myRecentFeedbacks.map((fb) => (
                  <Link
                    key={fb.id}
                    href={`/schedule?selected=${fb.scheduleId}`}
                    className="block rounded-xl border border-slate-100 bg-surface/60 p-3 transition hover:border-secondary dark:border-slate-800 dark:bg-[#0e1721]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-primary">
                        {fb.coachName} · {fb.category}
                      </span>
                      <span className="text-xs font-bold text-amber-500">
                        {"★".repeat(fb.rating)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {fb.comment}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </section>

          {/* Compact Notice Preview linking to /notices */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-primary">
                최근 공지사항
              </h2>
              <Link
                href="/notices"
                className="text-xs font-bold text-accent hover:underline dark:text-secondary"
              >
                공지 · 투표 전체 →
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {topNotices.map((notice) => (
                <Link
                  key={notice.id}
                  href="/notices"
                  className="block rounded-xl border border-slate-100 bg-surface/60 px-3.5 py-2.5 transition hover:border-secondary dark:border-slate-800 dark:bg-[#0e1721]"
                >
                  <div className="flex items-center gap-1.5">
                    {notice.poll && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        투표
                      </span>
                    )}
                    <p className="truncate text-xs font-bold text-primary">
                      {notice.title}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {notice.teamName} · {notice.date}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
        </>
      )}

      <AddScheduleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDate={modalDate}
      />
    </div>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "teams" ? "TEAMS" : "OVERVIEW";
  return <DashboardInner key={initialTab} initialTab={initialTab} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-[#131d28]">
          마이페이지를 불러오는 중...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
