"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { TEAM_ROSTER_MEMBERS } from "@/data/mock-data";
import { ActivityTypeBadge } from "@/components/ui/badges";
import type { FeedbackCategory } from "@/types/hockey";

const CATEGORIES: FeedbackCategory[] = [
  "스케이팅",
  "슈팅",
  "패스·시야",
  "포지셔닝",
  "체력·컨디션",
  "종합",
];

function CoachFeedbackContent() {
  const searchParams = useSearchParams();
  const {
    user,
    teams,
    schedules,
    feedbacks,
    getRolesForTeam,
    canWriteFeedbackForTeam,
    canViewAllFeedbackForTeam,
    addCoachFeedback,
    deleteCoachFeedback,
  } = useHockey();

  const managedTeams = teams.filter((t) => t.kind === "MANAGED");
  const [selectedTeamId, setSelectedTeamId] = useState(
    managedTeams[0]?.id ?? teams[0]?.id ?? ""
  );

  // Derive roles & permissions strictly from the selected team's account membership
  const teamRoles = getRolesForTeam(selectedTeamId);
  const canWrite = canWriteFeedbackForTeam(selectedTeamId);
  const canViewAll = canViewAllFeedbackForTeam(selectedTeamId);
  const isAdminOnly = teamRoles.includes("TEAM_ADMIN") && !canWrite;

  const teamSchedules = schedules.filter((s) => s.teamId === selectedTeamId);
  const [scheduleId, setScheduleId] = useState(
    () => searchParams.get("schedule") ?? teamSchedules[0]?.id ?? ""
  );
  const [memberId, setMemberId] = useState(TEAM_ROSTER_MEMBERS[0].id);
  const [category, setCategory] = useState<FeedbackCategory>("스케이팅");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState("");
  const [nextDrill, setNextDrill] = useState("");
  const [memberFilter, setMemberFilter] = useState<string>("ALL");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [savedToast, setSavedToast] = useState(false);

  const effectiveScheduleId =
    teamSchedules.find((s) => s.id === scheduleId)?.id ??
    teamSchedules[0]?.id ??
    "";

  const applyDatePreset = (preset: "ALL" | "WEEK" | "MONTH") => {
    if (preset === "ALL") {
      setStartDate("");
      setEndDate("");
    } else if (preset === "WEEK") {
      setStartDate("2026-12-01");
      setEndDate("2026-12-07");
    } else {
      setStartDate("2026-12-01");
      setEndDate("2026-12-31");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite || !effectiveScheduleId || !comment.trim()) return;
    const member = TEAM_ROSTER_MEMBERS.find((m) => m.id === memberId);

    addCoachFeedback({
      scheduleId: effectiveScheduleId,
      teamId: selectedTeamId,
      memberId,
      memberName: member?.name ?? "멤버",
      coachName: `${user.name} 코치`,
      category,
      rating,
      comment: comment.trim(),
      nextDrill: nextDrill.trim() || undefined,
    });
    setComment("");
    setNextDrill("");
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  // Members see ONLY their own feedback; Coaches & Admins linked to this team can view ALL members' feedback
  // Only Coaches can write/delete on this page (Admins edit/manage in Team Admin page)
  const visibleFeedbacks = feedbacks.filter((fb) => {
    if (fb.teamId !== selectedTeamId) return false;
    if (!canViewAll && fb.memberId !== user.id) return false;
    if (canViewAll && memberFilter !== "ALL" && fb.memberId !== memberFilter) {
      return false;
    }

    const sch = schedules.find((s) => s.id === fb.scheduleId);
    const targetDate = sch?.date ?? fb.createdAt;
    if (startDate && targetDate < startDate) return false;
    if (endDate && targetDate > endDate) return false;

    return true;
  });

  const selectedTeamName =
    teams.find((t) => t.id === selectedTeamId)?.name ?? "소속 팀";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">훈련 피드백</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {canWrite
              ? `${selectedTeamName} 소속 전체 멤버의 피드백을 기간별로 조회하고 인원별로 등록할 수 있습니다.`
              : canViewAll
                ? `${selectedTeamName} 소속 멤버의 코치 피드백을 기간별로 조회할 수 있습니다.`
                : `${selectedTeamName}에서 받은 코치 피드백을 날짜 기간별로 확인할 수 있습니다.`}
          </p>
        </div>

        <select
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value)}
          className="self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-primary shadow-xs dark:border-slate-700 dark:bg-[#131d28] sm:self-auto"
        >
          {managedTeams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Date Range Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#131d28] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-slate-500 dark:text-slate-400">
            기간 필터
          </span>
          <button
            type="button"
            onClick={() => applyDatePreset("ALL")}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
              !startDate && !endDate
                ? "bg-[#101820] text-white dark:bg-secondary dark:text-[#101820]"
                : "bg-surface text-slate-600 hover:bg-slate-200/70 dark:bg-[#0d151e] dark:text-slate-300"
            }`}
          >
            전체 기간
          </button>
          <button
            type="button"
            onClick={() => applyDatePreset("WEEK")}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
              startDate === "2026-12-01" && endDate === "2026-12-07"
                ? "bg-[#101820] text-white dark:bg-secondary dark:text-[#101820]"
                : "bg-surface text-slate-600 hover:bg-slate-200/70 dark:bg-[#0d151e] dark:text-slate-300"
            }`}
          >
            12월 첫째 주
          </button>
          <button
            type="button"
            onClick={() => applyDatePreset("MONTH")}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
              startDate === "2026-12-01" && endDate === "2026-12-31"
                ? "bg-[#101820] text-white dark:bg-secondary dark:text-[#101820]"
                : "bg-surface text-slate-600 hover:bg-slate-200/70 dark:bg-[#0d151e] dark:text-slate-300"
            }`}
          >
            이번 달
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="date"
            aria-label="시작 날짜"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-surface px-2.5 py-1.5 font-semibold text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
          />
          <span className="font-bold text-slate-400">~</span>
          <input
            type="date"
            aria-label="종료 날짜"
            min={startDate || undefined}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-surface px-2.5 py-1.5 font-semibold text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
          />
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => applyDatePreset("ALL")}
              className="rounded-lg px-2 py-1 text-[11px] font-bold text-slate-400 hover:bg-surface hover:text-primary dark:hover:bg-slate-800"
            >
              초기화
            </button>
          )}
        </div>
      </div>

      {/* Main Content: 2-column for Coach/Admin on this team, Clean Full-Width for Member */}
      <div className={canWrite ? "grid gap-6 lg:grid-cols-12" : "space-y-4"}>
        {/* Coach / Admin Write Form */}
        {canWrite && (
          <section className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
            <h2 className="text-base font-extrabold text-primary">
              인원별 훈련 · 경기 피드백 등록
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              작성자:{" "}
              <strong className="text-primary">{user.name} 코치</strong> · 등록
              즉시 해당 멤버의 스케줄과 대시보드에 표시됩니다.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  대상 일정 (훈련 · 경기)
                </label>
                <select
                  value={effectiveScheduleId}
                  onChange={(e) => setScheduleId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                >
                  {teamSchedules.map((sch) => (
                    <option key={sch.id} value={sch.id}>
                      [{sch.date}] {sch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  피드백 대상 인원 선택
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {TEAM_ROSTER_MEMBERS.map((member) => {
                    const active = memberId === member.id;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => setMemberId(member.id)}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                          active
                            ? "border-accent bg-blue-50 text-accent dark:border-secondary dark:bg-secondary/15 dark:text-secondary"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e] dark:text-slate-300"
                        }`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#101820] text-[10px] font-bold text-white dark:bg-secondary dark:text-[#101820]">
                          {member.name.slice(0, 1)}
                        </span>
                        <span className="truncate">{member.name}</span>
                        <span className="ml-auto text-[10px] opacity-70">
                          {member.position}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  피드백 영역
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                        category === cat
                          ? "bg-[#101820] text-white dark:bg-secondary dark:text-[#101820]"
                          : "bg-surface text-slate-600 hover:bg-slate-200/70 dark:bg-[#0d151e] dark:text-slate-300"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  오늘 훈련 수행도 ({rating} / 5)
                </label>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {([1, 2, 3, 4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border text-base transition ${
                        n <= rating
                          ? "border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-500/40 dark:bg-amber-500/15"
                          : "border-slate-200 bg-white text-slate-300 dark:border-slate-700 dark:bg-[#0d151e] dark:text-slate-600"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  피드백 내용 *
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="좋았던 점과 보완할 포인트를 구체적으로 작성해 주세요."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  다음 훈련 추천 드릴 (선택)
                </label>
                <input
                  type="text"
                  value={nextDrill}
                  onChange={(e) => setNextDrill(e.target.value)}
                  placeholder="예: 원타이머 리시브 후 퀵 릴리즈 20회"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#101820] py-2.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
              >
                {savedToast ? "✓ 피드백이 등록되었습니다!" : "피드백 등록"}
              </button>
            </form>
          </section>
        )}

        {/* Feedback List */}
        <section
          className={`${
            canWrite ? "lg:col-span-7" : ""
          } rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-primary">
                {canViewAll
                  ? `팀 전체 멤버 피드백 내역 (${visibleFeedbacks.length}건)`
                  : `내가 받은 코치 피드백 (${visibleFeedbacks.length}건)`}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {canViewAll
                  ? "인원별·기간별 필터로 각 멤버의 누적 피드백을 조회할 수 있습니다."
                  : "일정별로 받은 코치의 조언과 추천 드릴을 기간별로 확인하세요."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {canViewAll && (
                <select
                  value={memberFilter}
                  onChange={(e) => setMemberFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs font-bold text-primary dark:border-slate-700 dark:bg-[#0d151e]"
                >
                  <option value="ALL">전체 멤버</option>
                  {TEAM_ROSTER_MEMBERS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.position})
                    </option>
                  ))}
                </select>
              )}
              {isAdminOnly && (
                <Link
                  href="/admin"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-primary hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e] dark:hover:bg-slate-800"
                >
                  팀 관리자에서 수정 →
                </Link>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {visibleFeedbacks.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">
                선택한 기간에 해당하는 피드백이 없습니다.
              </p>
            ) : (
              visibleFeedbacks.map((fb) => {
                const sch = schedules.find((s) => s.id === fb.scheduleId);
                return (
                  <div
                    key={fb.id}
                    className="rounded-2xl border border-slate-100 bg-surface/70 p-4 space-y-2.5 dark:border-slate-800 dark:bg-[#0e1721]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#101820] text-xs font-bold text-white dark:bg-secondary dark:text-[#101820]">
                          {fb.memberName.slice(0, 1)}
                        </span>
                        <span className="text-sm font-extrabold text-primary">
                          {fb.memberName}
                        </span>
                        <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800 dark:bg-blue-500/20 dark:text-blue-300">
                          {fb.category}
                        </span>
                        <span className="text-xs font-bold text-amber-500">
                          {"★".repeat(fb.rating)}
                          <span className="text-slate-300 dark:text-slate-600">
                            {"★".repeat(5 - fb.rating)}
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span>
                          {fb.coachName} · {fb.createdAt}
                        </span>
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => deleteCoachFeedback(fb.id)}
                            className="text-rose-500 hover:underline font-semibold"
                          >
                            삭제
                          </button>
                        )}
                      </div>
                    </div>

                    {sch && (
                      <Link
                        href={`/schedule?selected=${sch.id}`}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-accent dark:text-slate-400"
                      >
                        <ActivityTypeBadge type={sch.activityType} />
                        <span className="font-semibold text-primary hover:text-accent">
                          {sch.date} · {sch.title}
                        </span>
                      </Link>
                    )}

                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {fb.comment}
                    </p>

                    {fb.nextDrill && (
                      <div className="rounded-xl border border-secondary/30 bg-white px-3 py-2 text-xs dark:bg-[#131d28]">
                        <span className="font-extrabold text-accent">
                          추천 드릴:
                        </span>{" "}
                        <span className="text-slate-600 dark:text-slate-300">
                          {fb.nextDrill}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function CoachPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 dark:bg-[#131d28]">
          피드백을 불러오는 중입니다...
        </div>
      }
    >
      <CoachFeedbackContent />
    </Suspense>
  );
}
