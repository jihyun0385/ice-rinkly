"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { IceBasesTeamPickerModal } from "@/components/teams/icebases-team-picker";
import { BASELINE_COUNTS } from "@/data/mock-data";
import { TeamKindBadge } from "@/components/ui/badges";
import {
  CalendarIcon,
  ChevronRightIcon,
  MapPinIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { TeamAvatar } from "@/components/ui/team-avatar";
import type { Team } from "@/types/hockey";

const COLOR_SWATCHES = ["#0EA5E9", "#14B8A6", "#6366F1", "#F59E0B", "#EC4899"];

function formatDotDate(dateStr?: string | null) {
  if (!dateStr) return "";
  return dateStr.replace(/-/g, ".");
}

function getDurationLabel(startedAt?: string, endedAt?: string | null) {
  if (!startedAt) return "";
  const start = new Date(`${startedAt}T00:00:00`);
  const end = endedAt
    ? new Date(`${endedAt}T00:00:00`)
    : new Date("2026-12-01T00:00:00");
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";
  const months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;
  if (months <= 1) return "1개월";
  if (months < 12) return `${months}개월`;
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  return remMonths === 0 ? `${years}년` : `${years}년 ${remMonths}개월`;
}

function EditPeriodModal({
  team,
  onClose,
  onSave,
}: {
  team: Team;
  onClose: () => void;
  onSave: (teamId: string, startedAt: string, endedAt: string | null) => void;
}) {
  const [startedAt, setStartedAt] = useState(team.startedAt || "2026-01-01");
  const [isActive, setIsActive] = useState(!team.endedAt);
  const [endedAt, setEndedAt] = useState(team.endedAt || "2026-12-01");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(team.id, startedAt, isActive ? null : endedAt);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="팀 활동 기간 수정"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#131d28]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <TeamAvatar
              name={team.name}
              logoUrl={team.logoUrl}
              color={team.color}
              size="sm"
            />
            <h2 className="text-base font-extrabold text-primary">
              {team.name} 활동 기간 설정
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-surface dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              활동 시작일
            </label>
            <input
              type="date"
              required
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              활동 상태
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsActive(true)}
                className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                  isActive
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                현재 활동 중
              </button>
              <button
                type="button"
                onClick={() => setIsActive(false)}
                className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                  !isActive
                    ? "border-slate-500 bg-slate-100 text-slate-800 dark:border-slate-500 dark:bg-slate-700/60 dark:text-slate-100"
                    : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                활동 종료됨
              </button>
            </div>
          </div>

          {!isActive && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                활동 종료일
              </label>
              <input
                type="date"
                required
                min={startedAt}
                value={endedAt}
                onChange={(e) => setEndedAt(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>
          )}

          <p className="rounded-xl bg-surface p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-[#0d151e] dark:text-slate-400">
            활동 종료로 변경하더라도 이 팀에서 기록한 과거 출석, 경기 결과, 골·어시스트 기록은 모두 그대로 보존됩니다.
          </p>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-xl bg-accent px-5 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
            >
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MyTeamsSection({ embedded = false }: { embedded?: boolean }) {
  const {
    primaryTeam,
    teams,
    schedules,
    getRolesForTeam,
    addPersonalTeam,
    updateTeamPeriod,
    setPrimaryTeam,
  } = useHockey();
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "ENDED">(
    "ALL"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [iceBasesOpen, setIceBasesOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  // New team form state
  const [name, setName] = useState("");
  const [homeRink, setHomeRink] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [startedAt, setStartedAt] = useState("2026-12-01");
  const [isCurrentlyActive, setIsCurrentlyActive] = useState(true);
  const [endedAt, setEndedAt] = useState("2026-12-01");
  const [color, setColor] = useState(COLOR_SWATCHES[0]);

  const filterByActivity = (list: Team[]) =>
    list
      .filter((t) => {
        const ended = Boolean(t.endedAt);
        if (statusFilter === "ACTIVE") return !ended;
        if (statusFilter === "ENDED") return ended;
        return true;
      })
      .sort((a, b) => {
        if (a.id === primaryTeam?.id) return -1;
        if (b.id === primaryTeam?.id) return 1;
        return 0;
      });

  const activeCount = teams.filter((t) => !t.endedAt).length;
  const endedCount = teams.filter((t) => Boolean(t.endedAt)).length;

  const managedTeams = filterByActivity(
    teams.filter((t) => t.kind === "MANAGED")
  );
  const personalTeams = filterByActivity(
    teams.filter((t) => t.kind === "PERSONAL")
  );

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addPersonalTeam({
      name: name.trim(),
      homeRink: homeRink.trim(),
      description: "",
      color,
      logoUrl: logoUrl.trim() || undefined,
      startedAt,
      endedAt: isCurrentlyActive ? null : endedAt,
    });
    setName("");
    setHomeRink("");
    setLogoUrl("");
    setStartedAt("2026-12-01");
    setIsCurrentlyActive(true);
    setModalOpen(false);
  };

  const renderPeriodStrip = (team: Team) => {
    const isEnded = Boolean(team.endedAt);
    const duration = getDurationLabel(team.startedAt, team.endedAt);
    return (
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-surface/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0d151e]">
        <div className="flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-primary">
            {formatDotDate(team.startedAt) || "시작일 미정"} ~{" "}
            {isEnded ? formatDotDate(team.endedAt) : "현재"}
          </span>
          {duration && (
            <span className="text-[11px] text-slate-400">({duration})</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setEditingTeam(team)}
          className="text-[11px] font-bold text-accent hover:underline dark:text-secondary"
        >
          기간 수정
        </button>
      </div>
    );
  };

  return (
    <section
      id="my-teams"
      className={
        embedded
          ? "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6 space-y-5"
          : "space-y-6"
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {embedded ? (
            <h2 className="text-base font-extrabold text-primary sm:text-lg">
              나의 팀 관리
            </h2>
          ) : (
            <h1 className="text-2xl font-extrabold text-primary">나의 팀</h1>
          )}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            팀 가입 현황을 확인하고, 새 팀 추가 및 팀별 활동 기간·메인 팀을 관리합니다.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIceBasesOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
          >
            <span>🔍 등록 팀 찾기</span>
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-primary shadow-2xs hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e] dark:hover:bg-slate-800"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>직접 팀 추가</span>
          </button>
        </div>
      </div>

      {/* Activity Status Filter Tabs + Current Main Team Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-surface p-1 dark:bg-[#0d151e]">
          {(
            [
              { key: "ALL", label: `전체 (${teams.length})` },
              { key: "ACTIVE", label: `활동 중 (${activeCount})` },
              { key: "ENDED", label: `활동 종료 (${endedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                statusFilter === tab.key
                  ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                  : "text-slate-500 hover:text-primary dark:text-slate-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {primaryTeam && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
            <span className="font-extrabold text-amber-600 dark:text-amber-400">
              ★ 메인 팀
            </span>
            <TeamAvatar
              name={primaryTeam.name}
              logoUrl={primaryTeam.logoUrl}
              color={primaryTeam.color}
              size="sm"
            />
            <span className="font-bold text-primary">{primaryTeam.name}</span>
          </div>
        )}
      </div>

      {/* Managed Teams Section */}
      {managedTeams.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              공식 팀 ({managedTeams.length})
            </h3>
            <span className="text-[11px] text-slate-400">
              공식 출석률 및 공식 경기 스탯 연동
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {managedTeams.map((team) => {
              const decAttended = schedules.filter(
                (s) => s.teamId === team.id && s.status === "ATTENDED"
              ).length;
              const totalAttended =
                BASELINE_COUNTS.managedAttendedBeforeDec + decAttended;
              const target = team.officialTargetSessions ?? 22;
              const rate = Math.min(
                100,
                Math.round((totalAttended / target) * 100)
              );
              const isEnded = Boolean(team.endedAt);
              const isPrimary = primaryTeam?.id === team.id;

              return (
                <div
                  key={team.id}
                  className={`rounded-2xl border bg-surface/40 p-4 transition hover:border-secondary dark:bg-[#0e1721] ${
                    isPrimary
                      ? "border-amber-300 ring-1 ring-amber-200/70 dark:border-amber-500/50 dark:ring-amber-500/20"
                      : "border-slate-200/80 dark:border-slate-800"
                  } ${isEnded ? "opacity-80" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <TeamAvatar
                        name={team.name}
                        logoUrl={team.logoUrl}
                        color={team.color}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="text-sm font-extrabold text-primary">
                            {team.name}
                          </h4>
                          <TeamKindBadge kind={team.kind} />
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isEnded
                                ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                            }`}
                          >
                            {isEnded ? "활동 종료" : "활동 중"}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-primary">
                            {getRolesForTeam(team.id)
                              .map((r) =>
                                r === "TEAM_ADMIN"
                                  ? "팀 관리자"
                                  : r === "COACH"
                                    ? "코치"
                                    : "멤버"
                              )
                              .join(" · ")}
                          </span>
                          <span>· 회원 {team.memberCount}명</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPrimaryTeam(team.id)}
                      className={`shrink-0 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                        isPrimary
                          ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                          : "border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-600 dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-400"
                      }`}
                    >
                      {isPrimary ? "★ 메인 팀" : "☆ 메인 설정"}
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>{team.homeRink}</span>
                  </div>

                  {renderPeriodStrip(team)}

                  <div className="mt-3 rounded-xl bg-white p-3 dark:bg-[#131d28]">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-600 dark:text-slate-300">
                        공식 출석률
                      </span>
                      <span className="text-primary">
                        {rate}% ({totalAttended} / {target}회)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-accent transition-all dark:bg-secondary"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2.5 dark:border-slate-800">
                    <Link
                      href="/schedule"
                      className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline dark:text-secondary"
                    >
                      <span>팀 훈련·경기 일정</span>
                      <ChevronRightIcon className="w-3.5 h-3.5" />
                    </Link>
                    {getRolesForTeam(team.id).includes("TEAM_ADMIN") && (
                      <Link
                        href="/admin"
                        className="rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
                      >
                        관리자 화면
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Personal / External Teams Section */}
      {personalTeams.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              외부 팀 ({personalTeams.length})
            </h3>
            <span className="text-[11px] text-slate-400">
              공식 출석률과 분리된 외부 활동·경기 기록
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {personalTeams.map((team) => {
              const teamSchedules = schedules.filter(
                (s) => s.teamId === team.id
              );
              const attendedCount = teamSchedules.filter(
                (s) => s.status === "ATTENDED"
              ).length;
              const gameCount = teamSchedules.filter(
                (s) => s.activityType === "GAME" && s.status === "ATTENDED"
              ).length;
              const goals = teamSchedules.reduce(
                (acc, s) => acc + (s.game?.myGoals ?? 0),
                0
              );
              const assists = teamSchedules.reduce(
                (acc, s) => acc + (s.game?.myAssists ?? 0),
                0
              );
              const isEnded = Boolean(team.endedAt);
              const isPrimary = primaryTeam?.id === team.id;

              return (
                <div
                  key={team.id}
                  className={`rounded-2xl border bg-surface/40 p-4 transition hover:border-secondary dark:bg-[#0e1721] ${
                    isPrimary
                      ? "border-amber-300 ring-1 ring-amber-200/70 dark:border-amber-500/50 dark:ring-amber-500/20"
                      : "border-slate-200/80 dark:border-slate-800"
                  } ${isEnded ? "opacity-80" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <TeamAvatar
                        name={team.name}
                        logoUrl={team.logoUrl}
                        color={team.color}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="truncate text-sm font-extrabold text-primary">
                            {team.name}
                          </h4>
                          <TeamKindBadge kind={team.kind} />
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isEnded
                                ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                            }`}
                          >
                            {isEnded ? "활동 종료" : "활동 중"}
                          </span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate">{team.homeRink}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPrimaryTeam(team.id)}
                      className={`shrink-0 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                        isPrimary
                          ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                          : "border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-600 dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-400"
                      }`}
                    >
                      {isPrimary ? "★ 메인 팀" : "☆ 메인 설정"}
                    </button>
                  </div>

                  {renderPeriodStrip(team)}

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-white p-2.5 text-center dark:bg-[#131d28]">
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        12월 완료
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-primary">
                        {attendedCount}회
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        출전 경기
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-primary">
                        {gameCount}경기
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        골 · 어시
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-accent dark:text-secondary">
                        {goals}G {assists}A
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {managedTeams.length === 0 && personalTeams.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-surface/40 p-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#0d151e] dark:text-slate-400">
          {statusFilter === "ENDED"
            ? "아직 활동 종료된 팀이 없습니다. 각 팀 카드의 '기간 수정'에서 종료일을 설정할 수 있어요."
            : "표시할 팀이 없습니다."}
        </div>
      )}

      {/* Team Directory Picker Modal */}
      <IceBasesTeamPickerModal
        open={iceBasesOpen}
        onClose={() => setIceBasesOpen(false)}
      />

      {/* Edit Team Activity Period Modal */}
      {editingTeam && (
        <EditPeriodModal
          key={editingTeam.id}
          team={editingTeam}
          onClose={() => setEditingTeam(null)}
          onSave={updateTeamPeriod}
        />
      )}

      {/* Manual Add External Team Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#131d28]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <h2 className="text-lg font-extrabold text-primary">
                외부 팀 직접 추가
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-surface dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="mt-4 space-y-4">
              <div className="flex items-center gap-4 rounded-2xl bg-surface p-3.5 dark:bg-[#0d151e]">
                <TeamAvatar
                  name={name || "팀"}
                  logoUrl={logoUrl || undefined}
                  color={color}
                  size="lg"
                />
                <div className="flex-1 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    팀 로고 이미지 (선택)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-slate-50 dark:border-slate-700 dark:bg-[#131d28]">
                      이미지 파일 선택
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoFileChange}
                        className="hidden"
                      />
                    </label>
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => setLogoUrl("")}
                        className="text-[11px] font-semibold text-rose-500 hover:underline"
                      >
                        제거
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  팀 이름 *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 분당 새벽 하키팀"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  주요 링크장
                </label>
                <input
                  type="text"
                  value={homeRink}
                  onChange={(e) => setHomeRink(e.target.value)}
                  placeholder="예: 탄천 종합운동장 빙상장"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              <div className="rounded-2xl bg-surface p-3.5 space-y-3 dark:bg-[#0d151e]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    활동 기간
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary">
                    <input
                      type="checkbox"
                      checked={isCurrentlyActive}
                      onChange={(e) => setIsCurrentlyActive(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-accent"
                    />
                    <span>현재 활동 중</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      활동 시작일
                    </label>
                    <input
                      type="date"
                      required
                      value={startedAt}
                      onChange={(e) => setStartedAt(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-primary dark:border-slate-700 dark:bg-[#131d28]"
                    />
                  </div>
                  {!isCurrentlyActive && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        활동 종료일
                      </label>
                      <input
                        type="date"
                        required
                        min={startedAt}
                        value={endedAt}
                        onChange={(e) => setEndedAt(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-primary dark:border-slate-700 dark:bg-[#131d28]"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  캘린더 구분 색상
                </label>
                <div className="mt-2 flex items-center gap-2.5">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`h-7 w-7 rounded-full transition ${
                        color === c
                          ? "ring-2 ring-primary ring-offset-2 dark:ring-offset-[#131d28]"
                          : ""
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent px-5 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
                >
                  팀 등록하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
