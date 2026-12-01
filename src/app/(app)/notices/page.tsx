"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import type { NoticeCategory } from "@/types/hockey";

const CATEGORY_META: Record<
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

export default function NoticesPage() {
  const { user, teams, notices, hasAdminTeam, voteNoticePoll } = useHockey();
  const [teamFilter, setTeamFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | NoticeCategory>(
    "ALL"
  );
  const [query, setQuery] = useState("");

  const managedTeams = teams.filter((t) => t.kind === "MANAGED");

  const filteredNotices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notices]
      .filter((n) => {
        if (teamFilter !== "ALL" && n.teamId !== teamFilter) return false;
        const cat: NoticeCategory =
          n.category ?? (n.poll ? "TOURNAMENT" : "GENERAL");
        if (categoryFilter !== "ALL" && cat !== categoryFilter) return false;
        if (
          q &&
          !n.title.toLowerCase().includes(q) &&
          !n.summary.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.date.localeCompare(a.date);
      });
  }, [notices, teamFilter, categoryFilter, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">공지사항</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            소속 팀의 일반 공지사항과 대회·행사 참여 투표를 확인하고 바로 응답할 수 있습니다.
          </p>
        </div>

        {hasAdminTeam && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] sm:self-auto"
          >
            <span>+ 공지 · 대회 투표 등록</span>
          </Link>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
        <div className="flex flex-wrap items-center gap-2">
          {managedTeams.length > 1 && (
            <select
              aria-label="팀 필터"
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-surface px-2.5 text-xs font-semibold text-primary dark:border-slate-700 dark:bg-[#0d151e]"
            >
              <option value="ALL">전체 팀</option>
              {managedTeams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex items-center rounded-lg bg-surface p-0.5 dark:bg-[#0d151e]">
            {(
              [
                { value: "ALL", label: "전체" },
                { value: "GENERAL", label: "일반 공지" },
                { value: "TOURNAMENT", label: "대회 안내" },
                { value: "EVENT", label: "행사 · 친선" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategoryFilter(opt.value)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  categoryFilter === opt.value
                    ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                    : "text-slate-500 hover:text-primary dark:text-slate-400"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="공지 제목 · 내용 검색"
          className="h-8 w-full rounded-lg border border-slate-200 bg-surface px-3 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e] sm:w-56"
        />
      </div>

      {/* Notices List */}
      <div className="space-y-3.5">
        {filteredNotices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-[#131d28]">
            조건에 해당하는 공지사항이 없습니다.
          </div>
        ) : (
          filteredNotices.map((notice) => {
            const category: NoticeCategory =
              notice.category ?? (notice.poll ? "TOURNAMENT" : "GENERAL");
            const meta = CATEGORY_META[category];
            const poll = category === "GENERAL" ? undefined : notice.poll;

            const goingVotes =
              poll?.votes.filter((v) => v.choice === "GOING") ?? [];
            const maybeVotes =
              poll?.votes.filter((v) => v.choice === "MAYBE") ?? [];
            const notGoingVotes =
              poll?.votes.filter((v) => v.choice === "NOT_GOING") ?? [];
            const myVote = poll?.votes.find(
              (v) => v.userId === user.id || v.name === user.name
            )?.choice;

            return (
              <article
                key={notice.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    {notice.isPinned && (
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-accent dark:bg-secondary/20 dark:text-secondary">
                        고정
                      </span>
                    )}
                    {poll && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          poll.isClosed
                            ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                        }`}
                      >
                        {poll.isClosed ? "투표 마감" : `투표 진행 중 (~${poll.deadline})`}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-400">
                    {notice.teamName} · {notice.author} · {notice.date}
                  </span>
                </div>

                <h2 className="mt-2.5 text-base font-extrabold text-primary sm:text-lg">
                  {notice.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {notice.summary}
                </p>

                {/* Interactive Poll Box (Only for Tournament / Event notices with poll) */}
                {poll && (
                  <div className="mt-4 rounded-2xl border border-slate-200/80 bg-surface/60 p-4 space-y-3 dark:border-slate-700/80 dark:bg-[#0d151e]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-primary sm:text-sm">
                          🗳️ {poll.title}
                        </p>
                        {(poll.competitionName || poll.location) && (
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {[
                              poll.competitionName,
                              poll.division,
                              poll.location,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400">
                        총 {poll.votes.length}명 응답
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={poll.isClosed}
                        onClick={() => voteNoticePoll(notice.id, "GOING")}
                        className={`rounded-xl border py-2 text-xs font-bold transition disabled:opacity-60 ${
                          myVote === "GOING"
                            ? "border-emerald-500 bg-emerald-600 text-white shadow-2xs"
                            : "border-slate-200 bg-white text-primary hover:border-emerald-400 dark:border-slate-700 dark:bg-[#131d28]"
                        }`}
                      >
                        ✓ 참여 ({goingVotes.length})
                      </button>
                      <button
                        type="button"
                        disabled={poll.isClosed}
                        onClick={() => voteNoticePoll(notice.id, "MAYBE")}
                        className={`rounded-xl border py-2 text-xs font-bold transition disabled:opacity-60 ${
                          myVote === "MAYBE"
                            ? "border-amber-500 bg-amber-500 text-white shadow-2xs"
                            : "border-slate-200 bg-white text-primary hover:border-amber-400 dark:border-slate-700 dark:bg-[#131d28]"
                        }`}
                      >
                        미정 ({maybeVotes.length})
                      </button>
                      <button
                        type="button"
                        disabled={poll.isClosed}
                        onClick={() => voteNoticePoll(notice.id, "NOT_GOING")}
                        className={`rounded-xl border py-2 text-xs font-bold transition disabled:opacity-60 ${
                          myVote === "NOT_GOING"
                            ? "border-rose-500 bg-rose-500 text-white shadow-2xs"
                            : "border-slate-200 bg-white text-primary hover:border-rose-400 dark:border-slate-700 dark:bg-[#131d28]"
                        }`}
                      >
                        불참 ({notGoingVotes.length})
                      </button>
                    </div>

                    {goingVotes.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          참여 확정 ({goingVotes.length}명):
                        </span>
                        {goingVotes.map((v) => (
                          <span
                            key={v.userId}
                            className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          >
                            {v.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
