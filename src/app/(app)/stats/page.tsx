"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { BASELINE_COUNTS, MONTHLY_TREND } from "@/data/mock-data";
import { HOCKEY_TIERS, SESSIONS_PER_LEVEL } from "@/lib/level";
import {
  ActivityTypeBadge,
  OutcomeBadge,
  StatPill,
  StatusBadge,
  TeamKindBadge,
} from "@/components/ui/badges";
import { TeamAvatar } from "@/components/ui/team-avatar";
import type { GameType } from "@/types/hockey";

const GAME_CLASSIFICATIONS: GameType[] = [
  "대회",
  "리그전",
  "토너먼트",
  "친선 경기",
  "자체전",
  "용병 경기",
];

export default function StatsPage() {
  const { teams, schedules, summary, levelProgress } = useHockey();
  const [filterKind, setFilterKind] = useState<"ALL" | "MANAGED" | "PERSONAL">("ALL");
  const [logCategory, setLogCategory] = useState<"ALL" | "TRAINING" | "GAME">("ALL");
  const [gameTypeFilter, setGameTypeFilter] = useState<"ALL" | GameType>("ALL");

  const filteredTeams = teams.filter((t) =>
    filterKind === "ALL" ? true : t.kind === filterKind
  );

  const filteredSchedules = schedules
    .filter((s) => {
      if (filterKind !== "ALL" && s.teamKind !== filterKind) return false;
      if (logCategory === "TRAINING" && s.activityType === "GAME") return false;
      if (logCategory === "GAME" && s.activityType !== "GAME") return false;
      if (gameTypeFilter !== "ALL") {
        if (s.activityType !== "GAME" || !s.game) return false;
        const normalizedType =
          s.game.gameType === "친선전" ? "친선 경기" : s.game.gameType;
        if (normalizedType !== gameTypeFilter) return false;
      }
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const hasLogFilter = logCategory !== "ALL" || gameTypeFilter !== "ALL";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">
            훈련 기록 · 경기 스탯
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            공식 팀 출석률과 개인 운동 기록을 분리해 확인하고, 누적 골·어시스트를 집계합니다.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 self-start dark:border-slate-700 dark:bg-[#131d28]">
          {(
            [
              { key: "ALL", label: "전체" },
              { key: "MANAGED", label: "공식 팀" },
              { key: "PERSONAL", label: "외부 팀" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterKind(tab.key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                filterKind === tab.key
                  ? "bg-[#101820] text-white dark:bg-secondary dark:text-[#101820]"
                  : "text-slate-600 hover:text-primary dark:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Level Roadmap & Achievement Badges */}
      <section
        id="level-roadmap"
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6 space-y-5"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
              HOCKEY LEVEL & ACHIEVEMENTS
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-primary">
              출석 레벨 로드맵 · 현재 Lv.{levelProgress.level} (
              {levelProgress.tier.emoji} {levelProgress.tier.name})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              공식 팀 출석과 개인 운동 기록을 합산해 {SESSIONS_PER_LEVEL}회마다 1레벨씩 올라갑니다.
            </p>
          </div>
          <div className="rounded-xl bg-surface px-3.5 py-2 text-right dark:bg-[#0d151e]">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              누적 출석 · 운동
            </p>
            <p className="text-base font-extrabold text-primary">
              {levelProgress.totalSessions}회
            </p>
          </div>
        </div>

        {/* 7-Tier Roadmap */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {HOCKEY_TIERS.map((tier) => {
            const isCurrent = levelProgress.tier.id === tier.id;
            const isUnlocked = levelProgress.level >= tier.minLevel;
            return (
              <div
                key={tier.id}
                className={`rounded-xl border p-3 text-center transition ${
                  isCurrent
                    ? "border-accent bg-blue-50/70 shadow-xs dark:border-secondary dark:bg-secondary/15"
                    : isUnlocked
                      ? "border-slate-200 bg-surface/60 dark:border-slate-700 dark:bg-[#0e1721]"
                      : "border-dashed border-slate-200 bg-white/50 opacity-55 dark:border-slate-800 dark:bg-[#0d151e]/50"
                }`}
              >
                <div className="text-2xl">{tier.emoji}</div>
                <p className="mt-1 text-[11px] font-extrabold text-primary">
                  Lv.{tier.minLevel}+
                </p>
                <p className="mt-0.5 text-xs font-bold text-primary">
                  {tier.name}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {isCurrent ? "현재 티어" : isUnlocked ? "달성 완료" : "잠김"}
                </p>
              </div>
            );
          })}
        </div>

        {/* Achievement Badges */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            활동 뱃지 ({levelProgress.badges.filter((b) => b.unlocked).length} /{" "}
            {levelProgress.badges.length} 달성)
          </h3>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {levelProgress.badges.map((badge) => (
              <div
                key={badge.id}
                className={`flex items-center gap-3 rounded-xl border p-3 ${
                  badge.unlocked
                    ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                    : "border-slate-200/70 bg-surface/40 opacity-60 dark:border-slate-800 dark:bg-[#0e1721]"
                }`}
              >
                <span className="text-2xl">{badge.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-extrabold text-primary">
                      {badge.title}
                    </p>
                    {badge.unlocked && (
                      <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        달성
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Career Hockey Stat Board */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent dark:text-secondary">
              PERSONAL GAME STATS · 2026 SEASON
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-primary">
              나의 누적 경기 기록
            </h2>
          </div>
          <Link
            href="/schedule?new=1"
            className="text-xs font-bold text-accent hover:underline dark:text-secondary"
          >
            + 새 경기·득점 기록 추가 →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-surface p-4 text-center dark:border-slate-800 dark:bg-[#0d151e]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              출전 경기
            </p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {summary.gamesPlayed}
              <span className="ml-0.5 text-xs font-semibold text-slate-400">
                경기
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-surface p-4 text-center dark:border-slate-800 dark:bg-[#0d151e]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              골 (G)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-300">
              {summary.totalGoals}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-surface p-4 text-center dark:border-slate-800 dark:bg-[#0d151e]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              어시스트 (A)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-accent dark:text-secondary">
              {summary.totalAssists}
            </p>
          </div>
        </div>
      </section>

      {/* Team Attendance & Personal Record Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        {filteredTeams.map((team) => {
          const teamSchedules = schedules.filter((s) => s.teamId === team.id);
          const decAttended = teamSchedules.filter(
            (s) => s.status === "ATTENDED"
          ).length;

          if (team.kind === "MANAGED") {
            const officialAttended =
              BASELINE_COUNTS.managedAttendedBeforeDec + decAttended;
            const target = team.officialTargetSessions ?? 22;
            const pct = Math.min(100, Math.round((officialAttended / target) * 100));
            return (
              <div
                key={team.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <TeamAvatar
                      name={team.name}
                      logoUrl={team.logoUrl}
                      color={team.color}
                      size="sm"
                    />
                    <h3 className="truncate text-sm font-extrabold text-primary">
                      {team.name}
                    </h3>
                  </div>
                  <TeamKindBadge kind="MANAGED" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-primary">
                  {pct}%
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  공식 출석 {officialAttended} / {target}회
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: team.color }}
                  />
                </div>
              </div>
            );
          }

          return (
            <div
              key={team.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TeamAvatar
                    name={team.name}
                    logoUrl={team.logoUrl}
                    color={team.color}
                    size="sm"
                  />
                  <h3 className="truncate text-sm font-extrabold text-primary">
                    {team.name}
                  </h3>
                </div>
                <TeamKindBadge kind="PERSONAL" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-primary">
                {decAttended}
                <span className="ml-1 text-base font-bold text-slate-400">회</span>
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                12월 개인 기록 완료 (공식 출석률과 별도 집계)
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, decAttended * 25)}%`,
                    backgroundColor: team.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Monthly Attendance & Activity Count Visualization */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-extrabold text-primary">
              월별 활동 및 공식 출석률 추이
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              공식 팀 출석률과 월별 총 운동 횟수 변화를 함께 확인합니다.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
              공식 출석률(%)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-secondary" />
              월별 운동(회)
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-4 items-end h-44 pt-4">
          {MONTHLY_TREND.map((m) => {
            const totalSessions = m.managedSessions + m.personalSessions;
            return (
              <div
                key={m.month}
                className="flex flex-col items-center gap-2 h-full justify-end"
              >
                <div className="flex items-end gap-2 w-full justify-center h-32">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-bold text-accent">
                      {m.managedRate}%
                    </span>
                    <div
                      className="w-7 sm:w-10 rounded-t-lg bg-accent/85 transition-all"
                      style={{ height: `${Math.round(m.managedRate * 0.95)}px` }}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-bold text-[#3b7aa3] dark:text-secondary">
                      {totalSessions}회
                    </span>
                    <div
                      className="w-7 sm:w-10 rounded-t-lg bg-secondary transition-all"
                      style={{ height: `${Math.min(96, totalSessions * 9)}px` }}
                    />
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {m.month}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete Activity & Game Log Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-extrabold text-primary">
            운동 · 경기 상세 이력 ({filteredSchedules.length}건)
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg bg-surface p-0.5 dark:bg-[#0d151e]">
              {(
                [
                  { value: "ALL", label: "전체" },
                  { value: "TRAINING", label: "일반 훈련" },
                  { value: "GAME", label: "경기" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setLogCategory(opt.value);
                    if (opt.value === "TRAINING") {
                      setGameTypeFilter("ALL");
                    }
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    logCategory === opt.value
                      ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                      : "text-slate-500 hover:text-primary dark:text-slate-400"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {logCategory !== "TRAINING" && (
              <select
                aria-label="경기 분류 필터"
                value={gameTypeFilter}
                onChange={(e) => {
                  const val = e.target.value as "ALL" | GameType;
                  setGameTypeFilter(val);
                  if (val !== "ALL") {
                    setLogCategory("GAME");
                  }
                }}
                className={`h-8 rounded-lg border px-2.5 text-xs font-semibold transition focus:border-accent focus:outline-none ${
                  gameTypeFilter !== "ALL"
                    ? "border-amber-400/70 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                    : "border-slate-200 bg-surface text-primary dark:border-slate-700 dark:bg-[#0d151e]"
                }`}
              >
                <option value="ALL">전체 경기 분류</option>
                {GAME_CLASSIFICATIONS.map((gt) => (
                  <option key={gt} value={gt}>
                    {gt}
                  </option>
                ))}
              </select>
            )}

            {hasLogFilter && (
              <button
                type="button"
                onClick={() => {
                  setLogCategory("ALL");
                  setGameTypeFilter("ALL");
                }}
                className="text-xs font-semibold text-slate-400 hover:text-primary"
              >
                초기화
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 dark:border-slate-800">
                <th className="pb-3 pr-4">날짜</th>
                <th className="pb-3 pr-4">팀 · 구분</th>
                <th className="pb-3 pr-4">활동 / 경기 내용</th>
                <th className="pb-3 pr-4">경기 결과 · 내 기록</th>
                <th className="pb-3 text-right">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSchedules.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-xs text-slate-400"
                  >
                    선택한 조건에 해당하는 운동 · 경기 이력이 없습니다.
                  </td>
                </tr>
              ) : (
                filteredSchedules.map((row) => (
                <tr key={row.id} className="hover:bg-surface/50 dark:hover:bg-[#0e1721]">
                  <td className="py-3.5 pr-4 whitespace-nowrap text-xs font-bold text-primary">
                    {row.date}
                    <div className="text-[11px] font-normal text-slate-400">
                      {row.startTime}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    <div className="text-xs font-bold text-primary">
                      {row.teamName}
                    </div>
                    <div className="mt-1">
                      <TeamKindBadge kind={row.teamKind} />
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ActivityTypeBadge type={row.activityType} />
                      {row.game && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          {row.game.gameType}
                        </span>
                      )}
                      <Link
                        href={`/schedule?selected=${row.id}`}
                        className="font-bold text-primary hover:text-accent hover:underline text-xs sm:text-sm"
                      >
                        {row.title}
                      </Link>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {row.game?.competitionName
                        ? `🏆 ${row.game.competitionName} · ${row.location}`
                        : row.location}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    {row.game ? (
                      <div className="flex items-center gap-2">
                        <OutcomeBadge outcome={row.game.outcome} />
                        {row.game.ourScore !== undefined && (
                          <span className="text-xs font-bold text-primary">
                            {row.game.ourScore}:{row.game.opponentScore}
                          </span>
                        )}
                        {row.game.outcome !== "PENDING" && (
                          <StatPill
                            goals={row.game.myGoals}
                            assists={row.game.myAssists}
                          />
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
