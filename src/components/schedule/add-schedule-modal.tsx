"use client";

import React, { useEffect, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import {
  TournamentImportPanel,
  type TournamentPrefill,
} from "@/components/schedule/tournament-import-panel";
import { TeamAvatar } from "@/components/ui/team-avatar";
import type { IceBasesTeam } from "@/app/api/icebases/teams/route";
import type {
  ActivityType,
  GameOutcome,
  GameType,
  HockeyScheduleItem,
  ScheduleStatus,
} from "@/types/hockey";

interface AddScheduleModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (item: HockeyScheduleItem) => void;
  defaultDate?: string;
  defaultActivityType?: ActivityType;
  defaultTab?: "SINGLE" | "TOURNAMENT";
  tournamentPrefill?: TournamentPrefill;
}

const ACTIVITY_OPTIONS: { value: ActivityType; label: string }[] = [
  { value: "TRAINING", label: "팀 훈련" },
  { value: "GAME", label: "경기 (골·어시)" },
  { value: "PRACTICE", label: "개인 연습" },
  { value: "GUEST", label: "게스트" },
];

const GAME_TYPES: GameType[] = [
  "친선 경기",
  "대회",
  "리그전",
  "토너먼트",
  "자체전",
  "용병 경기",
];

const COMPETITION_GAME_TYPES: GameType[] = ["대회", "리그전", "토너먼트"];

function AddScheduleModalInner({
  onClose,
  onCreated,
  defaultDate = "2026-12-16",
  defaultActivityType = "TRAINING",
  defaultTab = "SINGLE",
  tournamentPrefill,
}: Omit<AddScheduleModalProps, "open">) {
  const { primaryTeam, teams, getRolesForTeam, addSchedule } = useHockey();

  const defaultTeam = primaryTeam?.id ?? teams[0]?.id ?? "";

  const [modalTab, setModalTab] = useState<"SINGLE" | "TOURNAMENT">(defaultTab);
  const [teamId, setTeamId] = useState(defaultTeam);
  const [activityType, setActivityType] =
    useState<ActivityType>(defaultActivityType);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState("20:00");
  const [endTime, setEndTime] = useState("21:30");
  const [location, setLocation] = useState("목동 실내 아이스링크");
  const [coachName, setCoachName] = useState("");
  const [curriculumText, setCurriculumText] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [status, setStatus] = useState<ScheduleStatus>(
    defaultDate >= "2026-12-11" ? "UPCOMING" : "ATTENDED"
  );

  // Game fields
  const [gameType, setGameType] = useState<GameType>("친선 경기");
  const [competitionName, setCompetitionName] = useState("");
  const [opponent, setOpponent] = useState("");
  const [opponentSuggestions, setOpponentSuggestions] = useState<IceBasesTeam[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [ourScore, setOurScore] = useState<string>("3");
  const [opponentScore, setOpponentScore] = useState<string>("2");
  const [myGoals, setMyGoals] = useState<number>(1);
  const [myAssists, setMyAssists] = useState<number>(1);

  useEffect(() => {
    if (activityType !== "GAME" || !showSuggestions) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams();
        if (opponent.trim()) params.set("q", opponent.trim());
        else params.set("age", "성인부");
        const res = await fetch(`/api/icebases/teams?${params.toString()}`);
        if (!res.ok) return;
        const data = (await res.json()) as { teams: IceBasesTeam[] };
        if (!cancelled) {
          setOpponentSuggestions(data.teams.slice(0, 6));
        }
      } catch {
        // Ignore
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activityType, opponent, showSuggestions]);

  const selectedTeam = teams.find((t) => t.id === teamId);
  const isOfficialAdminForTeam =
    selectedTeam?.kind === "MANAGED" &&
    getRolesForTeam(selectedTeam.id).includes("TEAM_ADMIN");

  const computeOutcome = (): GameOutcome => {
    if (status === "UPCOMING") return "PENDING";
    const ours = Number(ourScore);
    const theirs = Number(opponentScore);
    if (Number.isNaN(ours) || Number.isNaN(theirs)) return "PENDING";
    if (ours > theirs) return "WIN";
    if (ours < theirs) return "LOSS";
    return "DRAW";
  };

  const isCompetitionType = COMPETITION_GAME_TYPES.includes(gameType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedComp = isCompetitionType ? competitionName.trim() : "";
    const fallbackTitle =
      activityType === "GAME"
        ? `${cleanedComp ? `[${cleanedComp}] ` : `${gameType} `}${
            opponent.trim() ? `vs ${opponent.trim()}` : "경기"
          }`
        : `${selectedTeam?.name ?? "개인"} ${
            ACTIVITY_OPTIONS.find((a) => a.value === activityType)?.label ?? "운동"
          }`;

    const curriculumLines = curriculumText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const created = addSchedule({
      teamId,
      isOfficialSchedule: isOfficialAdminForTeam,
      title: title.trim() || fallbackTitle,
      date,
      startTime,
      endTime,
      location: location.trim() || "직접 등록한 링크장",
      activityType,
      status,
      coachName: coachName.trim() || undefined,
      curriculum: curriculumLines.length > 0 ? curriculumLines : undefined,
      youtubeUrl: youtubeUrl.trim() || undefined,
      game:
        activityType === "GAME"
          ? {
              gameType,
              competitionName: cleanedComp || undefined,
              opponent: opponent.trim() || "상대팀 미정",
              ourScore:
                status === "UPCOMING" || ourScore === ""
                  ? undefined
                  : Number(ourScore),
              opponentScore:
                status === "UPCOMING" || opponentScore === ""
                  ? undefined
                  : Number(opponentScore),
              outcome: computeOutcome(),
              myGoals: status === "UPCOMING" ? 0 : myGoals,
              myAssists: status === "UPCOMING" ? 0 : myAssists,
            }
          : undefined,
    });

    onCreated?.(created);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="일정 및 경기 등록"
      onClick={onClose}
    >
      <div
        className={`max-h-[90vh] w-full ${
          modalTab === "TOURNAMENT" ? "max-w-2xl" : "max-w-xl"
        } overflow-y-auto rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-700/80 dark:bg-[#131d28]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-primary">
              {modalTab === "TOURNAMENT"
                ? "대회 일정표 자동 등록"
                : isOfficialAdminForTeam
                  ? "공식 팀 스케줄 등록"
                  : "개별 일정 · 경기 추가"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {modalTab === "TOURNAMENT" ? (
                "대회명과 일정표를 첨부하면 경기 일정을 자동 추출해 참여 인원과 함께 스케줄에 일괄 등록합니다."
              ) : isOfficialAdminForTeam ? (
                <>
                  <span className="font-bold text-accent">{date}</span>에 팀 전체
                  멤버가 신청할 공식 스케줄을 등록합니다.
                </>
              ) : (
                <>
                  <span className="font-bold text-accent">{date}</span>에 팀 고정
                  스케줄 외 개별 훈련·경기 일정을 추가합니다.
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-400 hover:bg-surface hover:text-primary dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        {/* Registration Mode Switcher */}
        <div className="mt-4 grid grid-cols-2 rounded-xl bg-surface p-1 dark:bg-[#0d151e]">
          <button
            type="button"
            onClick={() => setModalTab("SINGLE")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              modalTab === "SINGLE"
                ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                : "text-slate-500 hover:text-primary dark:text-slate-400"
            }`}
          >
            단일 일정 · 경기 등록
          </button>
          <button
            type="button"
            onClick={() => setModalTab("TOURNAMENT")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              modalTab === "TOURNAMENT"
                ? "bg-white text-primary shadow-2xs dark:bg-[#1e2d3d] dark:text-white"
                : "text-slate-500 hover:text-primary dark:text-slate-400"
            }`}
          >
            🏆 대회 일정표 자동 등록
          </button>
        </div>

        {modalTab === "TOURNAMENT" ? (
          <div className="mt-4">
            <TournamentImportPanel
              onClose={onClose}
              onCreated={onCreated}
              prefill={tournamentPrefill}
            />
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Team Select */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              팀 선택
            </label>
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
            >
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name} ({team.kind === "MANAGED" ? "공식 팀" : "외부 팀"})
                </option>
              ))}
            </select>
            {selectedTeam?.kind === "MANAGED" && (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {isOfficialAdminForTeam
                  ? "* 관리자 권한으로 등록되어 팀 전체 고정 스케줄로 공유됩니다."
                  : "* 팀 고정 스케줄은 관리자가 등록하며, 여기서는 내 캘린더용 개별 추가 일정으로 저장됩니다."}
              </p>
            )}
          </div>

          {/* Activity Type */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              활동 유형
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ACTIVITY_OPTIONS.map((opt) => {
                const active = activityType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setActivityType(opt.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      active
                        ? opt.value === "GAME"
                          ? "border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-500/70 dark:bg-amber-500/15 dark:text-amber-300"
                          : "border-accent bg-blue-50 text-accent dark:border-accent dark:bg-blue-500/15 dark:text-blue-300"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e] dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              일정명 (선택 — 비워두면 자동 입력)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                activityType === "GAME"
                  ? "예: 주말 친선 경기 vs 분당 타이거즈"
                  : "예: 정기 팀 훈련 · 스케이팅 & 슈팅"
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e] dark:placeholder:text-slate-500"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                날짜
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                시작 시간
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                종료 시간
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>
          </div>

          {/* Location & Attendance Status */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                링크장 / 장소
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="예: 목동 실내 아이스링크"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                참석 상태
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus("UPCOMING")}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    status === "UPCOMING"
                      ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                      : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  예정
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("ATTENDED")}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    status === "ATTENDED"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  참석 완료
                </button>
              </div>
            </div>
          </div>

          {/* Dynamic Game Info & Goals/Assists Section */}
          {activityType === "GAME" && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-amber-900 dark:text-amber-300">
                  🏒 경기 정보 및 내 골 · 어시스트 기록
                </p>
                {status === "ATTENDED" && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-accent dark:bg-secondary dark:text-[#101820]">
                    {myGoals}G · {myAssists}A
                  </span>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  경기 구분 (친선 경기 · 대회 · 리그 등)
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {GAME_TYPES.map((gt) => (
                    <button
                      key={gt}
                      type="button"
                      onClick={() => setGameType(gt)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                        gameType === gt
                          ? "border-amber-500 bg-amber-500 text-white shadow-2xs"
                          : "border-amber-200 bg-white text-slate-600 hover:border-amber-400 dark:border-amber-500/30 dark:bg-[#0d151e] dark:text-slate-300"
                      }`}
                    >
                      {gt}
                    </button>
                  ))}
                </div>
              </div>

              {isCompetitionType && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    대회 · 리그명
                  </label>
                  <input
                    type="text"
                    value={competitionName}
                    onChange={(e) => setCompetitionName(e.target.value)}
                    placeholder="예: 2026 서울시장배 아이스하키 대회, 전국 동호인 리그"
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-medium text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-amber-500/30 dark:bg-[#0d151e]"
                  />
                </div>
              )}

              <div className="relative">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  상대팀명
                </label>
                <input
                  type="text"
                  value={opponent}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                  onChange={(e) => {
                    setOpponent(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="예: 레인저스, 걸크러쉬, 가이즈..."
                  className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-medium text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-amber-500/30 dark:bg-[#0d151e]"
                />
                {showSuggestions && opponentSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-[#131d28]">
                    {opponentSuggestions.map((t) => (
                      <button
                        key={t.slug}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setOpponent(t.nameKo);
                          setShowSuggestions(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-surface dark:hover:bg-slate-800"
                      >
                        <TeamAvatar
                          name={t.nameKo}
                          logoUrl={t.logoUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-primary">
                            {t.nameKo}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            {t.region || t.practiceRegions.join(" · ")}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {status === "ATTENDED" ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        우리 팀 득점
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={ourScore}
                        onChange={(e) => setOurScore(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-bold text-primary focus:border-accent focus:outline-none dark:border-amber-500/30 dark:bg-[#0d151e]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        상대 팀 득점
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={opponentScore}
                        onChange={(e) => setOpponentScore(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-bold text-primary focus:border-accent focus:outline-none dark:border-amber-500/30 dark:bg-[#0d151e]"
                      />
                    </div>
                  </div>

                  {/* Personal Goals & Assists Steppers */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-white px-3 py-2.5 dark:border-amber-500/30 dark:bg-[#0d151e]">
                      <div>
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          내 골 (G)
                        </p>
                        <p className="text-lg font-extrabold text-primary">
                          {myGoals}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setMyGoals((v) => Math.max(0, v - 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-base font-bold text-primary hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => setMyGoals((v) => v + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#101820] text-base font-bold text-white hover:bg-slate-800 dark:bg-secondary dark:text-[#101820]"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-white px-3 py-2.5 dark:border-amber-500/30 dark:bg-[#0d151e]">
                      <div>
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          내 어시스트 (A)
                        </p>
                        <p className="text-lg font-extrabold text-primary">
                          {myAssists}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setMyAssists((v) => Math.max(0, v - 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-base font-bold text-primary hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => setMyAssists((v) => v + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#101820] text-base font-bold text-white hover:bg-slate-800 dark:bg-secondary dark:text-[#101820]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-amber-800/80 dark:text-amber-200/80">
                  * 예정 경기로 등록됩니다. 경기 종료 후 일정 상세 화면에서 스코어와 본인 골·어시스트를 바로 입력할 수 있어요.
                </p>
              )}
            </div>
          )}

          {/* Coach & Class Content Fields (No redundant memo field) */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                담당 코치 · 감독 (선택)
              </label>
              <input
                type="text"
                value={coachName}
                onChange={(e) => setCoachName(e.target.value)}
                placeholder="예: 정태훈 코치 · 강민혁 감독"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                수업 · 훈련 내용 (선택 — 줄바꿈으로 항목 구분)
              </label>
              <textarea
                rows={3}
                value={curriculumText}
                onChange={(e) => setCurriculumText(e.target.value)}
                placeholder={"예:\n워밍업 스케이팅 & 엣지 드릴 (20분)\n패스 & 슈팅 패턴 연습 (30분)\n미니게임 (30분)"}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                훈련 · 경기 다시보기 유튜브 링크 (선택)
              </label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtu.be/... 또는 https://www.youtube.com/watch?v=..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
            >
              등록하기
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}

export function AddScheduleModal(props: AddScheduleModalProps) {
  if (!props.open) return null;
  return (
    <AddScheduleModalInner
      key={`${props.defaultDate ?? "default"}-${props.defaultActivityType ?? "TRAINING"}-${props.defaultTab ?? "SINGLE"}-${props.tournamentPrefill?.competitionName ?? ""}`}
      onClose={props.onClose}
      onCreated={props.onCreated}
      defaultDate={props.defaultDate}
      defaultActivityType={props.defaultActivityType}
      defaultTab={props.defaultTab}
      tournamentPrefill={props.tournamentPrefill}
    />
  );
}
