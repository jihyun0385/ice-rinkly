"use client";

import React, { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import {
  BASELINE_COUNTS,
  CURRENT_USER,
  INITIAL_COACH_FEEDBACKS,
  INITIAL_INVOICES,
  INITIAL_NOTICES,
  INITIAL_SCHEDULES,
  INITIAL_TEAMS,
  INITIAL_TEAM_MEMBERS,
} from "@/data/mock-data";
import {
  calculateLevelProgress,
  type HockeyTier,
  type LevelProgress,
} from "@/lib/level";
import type {
  ActivityType,
  CoachFeedback,
  FeeInvoice,
  FeedbackCategory,
  GameOutcome,
  GameType,
  HockeyScheduleItem,
  NoticeCategory,
  NoticePoll,
  NoticeVoteChoice,
  ScheduleStatus,
  StaffRoleType,
  Team,
  TeamKind,
  TeamMemberRecord,
  TeamNotice,
  TeamRole,
  UserProfile,
} from "@/types/hockey";

const STORAGE_KEY = "ice-rinkly-ui-state-v1";

interface PersistedState {
  isAuthenticated: boolean;
  isDemoMode: boolean;
  user: UserProfile;
  teams: Team[];
  teamMembers: TeamMemberRecord[];
  schedules: HockeyScheduleItem[];
  feedbacks: CoachFeedback[];
  notices: TeamNotice[];
}

const DEFAULT_STATE: PersistedState = {
  isAuthenticated: false,
  isDemoMode: false,
  user: CURRENT_USER,
  teams: INITIAL_TEAMS,
  teamMembers: INITIAL_TEAM_MEMBERS,
  schedules: INITIAL_SCHEDULES,
  feedbacks: INITIAL_COACH_FEEDBACKS,
  notices: INITIAL_NOTICES,
};

let memoryState: PersistedState = DEFAULT_STATE;
let loadedFromStorage = false;
const listeners = new Set<() => void>();

function loadClientState(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  if (!loadedFromStorage) {
    loadedFromStorage = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        const hydratedTeams = parsed.teams?.length
          ? parsed.teams.map((t) => {
              const fallback = INITIAL_TEAMS.find((init) => init.id === t.id);
              const rawDesc = t.description ?? "";
              const isAutoDesc =
                rawDesc.includes("IceBases 디렉토리") ||
                rawDesc.includes(" · 클럽") ||
                rawDesc.includes(" / 클럽") ||
                rawDesc.includes("주말 새벽 대관") ||
                rawDesc.includes("정기 대관 훈련") ||
                rawDesc.includes("용병 경기 및 개인 스킬") ||
                rawDesc === "외부 활동 하키 팀" ||
                rawDesc === "개인 등록 하키 팀";
              return {
                ...t,
                description: isAutoDesc ? "" : rawDesc,
                startedAt: t.startedAt ?? fallback?.startedAt ?? "2026-12-01",
                endedAt: t.endedAt === undefined ? (fallback?.endedAt ?? null) : t.endedAt,
                logoUrl: t.logoUrl ?? fallback?.logoUrl,
              };
            })
          : INITIAL_TEAMS;
        const hydratedSchedules = parsed.schedules?.length
          ? parsed.schedules.map((s) => {
              const fallback = INITIAL_SCHEDULES.find((init) => init.id === s.id);
              const baseGame = s.game
                ? {
                    ...s.game,
                    competitionName:
                      s.game.competitionName ?? fallback?.game?.competitionName,
                    rosterStats: s.game.rosterStats
                      ? s.game.rosterStats.map((r) =>
                          r.userId === "user-kim-hockey"
                            ? { ...r, userName: "김지현" }
                            : r
                        )
                      : undefined,
                  }
                : s.game;
              return {
                ...s,
                coachName: s.coachName ?? fallback?.coachName,
                curriculum: s.curriculum ?? fallback?.curriculum,
                youtubeUrl:
                  s.youtubeUrl !== undefined ? s.youtubeUrl : fallback?.youtubeUrl,
                participants: s.participants ?? fallback?.participants,
                myRsvp: s.myRsvp ?? fallback?.myRsvp,
                registeredCount:
                  s.participants
                    ? s.participants.filter((p) => p.rsvpStatus === "GOING").length
                    : (fallback?.registeredCount ?? s.registeredCount),
                capacity: fallback?.capacity ?? s.capacity,
                game: baseGame,
              };
            })
          : INITIAL_SCHEDULES;

        // Ensure newly added default admin training (sch-9) appears for returning users
        const hasSch9 = hydratedSchedules.some((s) => s.id === "sch-9");
        const sch9Init = INITIAL_SCHEDULES.find((s) => s.id === "sch-9");
        const finalSchedules =
          !hasSch9 && sch9Init
            ? [...hydratedSchedules, sch9Init].sort((a, b) =>
                a.date.localeCompare(b.date)
              )
            : hydratedSchedules;

        const hydratedUser: UserProfile = {
          ...CURRENT_USER,
          ...(parsed.user ?? {}),
          primaryTeamId:
            parsed.user?.primaryTeamId ??
            hydratedTeams[0]?.id ??
            CURRENT_USER.primaryTeamId,
        };

        const syncedTeams = hydratedTeams.map((t) =>
          t.id === "team-ice-rinkly"
            ? {
                ...t,
                role: hydratedUser.activeRole,
                roles: rolesForSelectedRole(hydratedUser.activeRole),
              }
            : t
        );

        memoryState = {
          isAuthenticated: parsed.isAuthenticated ?? false,
          isDemoMode: parsed.isDemoMode ?? false,
          user: hydratedUser,
          teams: syncedTeams,
          teamMembers: parsed.teamMembers?.length
            ? parsed.teamMembers
            : INITIAL_TEAM_MEMBERS,
          schedules: finalSchedules,
          feedbacks: parsed.feedbacks?.length
            ? parsed.feedbacks
            : INITIAL_COACH_FEEDBACKS,
          notices: parsed.notices?.length ? parsed.notices : INITIAL_NOTICES,
        };
      }
    } catch {
      memoryState = DEFAULT_STATE;
    }
  }
  return memoryState;
}

function setStoreState(updater: (prev: PersistedState) => PersistedState) {
  const current = loadClientState();
  memoryState = updater(current);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const emptySubscribe = () => () => {};

function getServerSnapshot(): PersistedState {
  return DEFAULT_STATE;
}

export interface AddSchedulePayload {
  teamId: string;
  isOfficialSchedule?: boolean;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  activityType: ActivityType;
  status: ScheduleStatus;
  coachName?: string;
  curriculum?: string[];
  youtubeUrl?: string;
  participants?: Array<{ userId: string; name: string }>;
  game?: {
    gameType: GameType;
    competitionName?: string;
    opponent: string;
    ourScore?: number;
    opponentScore?: number;
    outcome: GameOutcome;
    myGoals: number;
    myAssists: number;
  };
}

export interface AddPersonalTeamPayload {
  name: string;
  englishName?: string;
  kind?: TeamKind;
  role?: TeamRole;
  description: string;
  homeRink: string;
  color: string;
  logoUrl?: string;
  sourceSlug?: string;
  sourceUrl?: string;
  startedAt?: string;
  endedAt?: string | null;
}

export interface AddCoachFeedbackPayload {
  scheduleId: string;
  teamId: string;
  memberId: string;
  memberName: string;
  coachName: string;
  category: FeedbackCategory;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  nextDrill?: string;
}

export interface RegisterMemberPayload {
  name: string;
  email: string;
  position: string;
  teamId?: string; // existing team id or "__new__"
  newTeamName?: string;
  newTeamRink?: string;
  newTeamLogoUrl?: string;
  role: TeamRole;
}

export interface LevelUpEvent {
  id: number;
  previousLevel: number;
  newLevel: number;
  tier: HockeyTier;
  totalSessions: number;
}

function resolveTeamRoles(team?: Team): TeamRole[] {
  if (!team || team.kind !== "MANAGED") return [];
  if (team.roles && team.roles.length > 0) return team.roles;
  return team.role ? [team.role] : ["MEMBER"];
}

function rolesForSelectedRole(role: TeamRole): TeamRole[] {
  if (role === "MEMBER") return ["MEMBER"];
  // 팀 관리자나 코치이면서 팀 멤버로 함께 활동할 수 있도록 기본 멀티 역할 구성
  return ["MEMBER", role];
}

function normalizeYoutubeUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

interface HockeyContextValue {
  isAuthenticated: boolean;
  isDemoMode: boolean;
  isHydrated: boolean;
  loginWithRole: (role: TeamRole, email?: string) => void;
  loginWithEmail: (email: string) => TeamRole;
  startDemo: (role?: TeamRole) => void;
  logout: () => void;
  user: UserProfile;
  primaryTeam: Team | undefined;
  adminTeams: Team[];
  hasAdminTeam: boolean;
  getRolesForTeam: (teamId: string) => TeamRole[];
  canWriteFeedbackForTeam: (teamId: string) => boolean;
  canViewAllFeedbackForTeam: (teamId: string) => boolean;
  teams: Team[];
  teamMembers: TeamMemberRecord[];
  schedules: HockeyScheduleItem[];
  feedbacks: CoachFeedback[];
  notices: TeamNotice[];
  invoices: FeeInvoice[];
  addSchedule: (payload: AddSchedulePayload) => HockeyScheduleItem;
  addSchedulesBatch: (payloads: AddSchedulePayload[]) => HockeyScheduleItem[];
  updateScheduleYoutubeUrl: (scheduleId: string, youtubeUrl: string) => void;
  deleteSchedule: (id: string) => void;
  toggleAttendance: (id: string) => void;
  toggleRegistration: (id: string) => void;
  setScheduleRsvp: (id: string, rsvp: "GOING" | "NOT_GOING") => void;
  updateMyGameStats: (
    scheduleId: string,
    goals: number,
    assists: number,
    gameResult?: {
      ourScore?: number;
      opponentScore?: number;
      outcome: GameOutcome;
    }
  ) => void;
  adminUpdateRosterStat: (
    scheduleId: string,
    userId: string,
    goals: number,
    assists: number,
    verified: boolean
  ) => void;
  addPersonalTeam: (payload: AddPersonalTeamPayload) => void;
  updateTeamPeriod: (
    teamId: string,
    startedAt: string,
    endedAt: string | null
  ) => void;
  addTeamMember: (payload: {
    teamId: string;
    name: string;
    email?: string;
    memberType: StaffRoleType;
    isTeamAdmin?: boolean;
    startedAt: string;
  }) => void;
  updateTeamMember: (
    id: string,
    updates: Partial<
      Pick<
        TeamMemberRecord,
        | "name"
        | "email"
        | "accountLinked"
        | "memberType"
        | "isTeamAdmin"
        | "startedAt"
        | "endedAt"
        | "status"
        | "attendedSessions"
        | "totalSessions"
      >
    >
  ) => void;
  removeTeamMember: (id: string) => void;
  addNotice: (payload: {
    teamId: string;
    category: NoticeCategory;
    title: string;
    summary: string;
    isPinned?: boolean;
    poll?: Omit<NoticePoll, "votes">;
  }) => void;
  voteNoticePoll: (noticeId: string, choice: NoticeVoteChoice) => void;
  toggleCloseNoticePoll: (noticeId: string) => void;
  deleteNotice: (noticeId: string) => void;
  addCoachFeedback: (payload: AddCoachFeedbackPayload) => void;
  updateCoachFeedback: (
    id: string,
    updates: {
      category?: FeedbackCategory;
      rating?: 1 | 2 | 3 | 4 | 5;
      comment?: string;
      nextDrill?: string;
    }
  ) => void;
  deleteCoachFeedback: (id: string) => void;
  registerMember: (payload: RegisterMemberPayload) => void;
  setActiveRole: (role: TeamRole) => void;
  setPrimaryTeam: (teamId: string) => void;
  resetDemoData: () => void;
  levelProgress: LevelProgress;
  levelUpEvent: LevelUpEvent | null;
  dismissLevelUp: () => void;
  summary: {
    totalActivities: number;
    thisMonthActivities: number;
    managedAttendedTotal: number;
    personalAttendedTotal: number;
    teamCount: number;
    gamesPlayed: number;
    totalGoals: number;
    totalAssists: number;
    totalPoints: number;
  };
}

function computeSummary(teams: Team[], schedules: HockeyScheduleItem[]) {
  const decManagedAttended = schedules.filter(
    (s) => s.teamKind === "MANAGED" && s.status === "ATTENDED"
  ).length;
  const decPersonalAttended = schedules.filter(
    (s) => s.teamKind === "PERSONAL" && s.status === "ATTENDED"
  ).length;

  const decGames = schedules.filter(
    (s) => s.activityType === "GAME" && s.status === "ATTENDED" && s.game
  );
  const decGoals = decGames.reduce((acc, s) => acc + (s.game?.myGoals ?? 0), 0);
  const decAssists = decGames.reduce(
    (acc, s) => acc + (s.game?.myAssists ?? 0),
    0
  );

  const managedAttendedTotal =
    BASELINE_COUNTS.managedAttendedBeforeDec + decManagedAttended;
  const personalAttendedTotal =
    BASELINE_COUNTS.personalAttendedBeforeDec + decPersonalAttended;
  const totalGoals = BASELINE_COUNTS.goalsBeforeDec + decGoals;
  const totalAssists = BASELINE_COUNTS.assistsBeforeDec + decAssists;

  return {
    totalActivities: managedAttendedTotal + personalAttendedTotal,
    thisMonthActivities: decManagedAttended + decPersonalAttended,
    managedAttendedTotal,
    personalAttendedTotal,
    teamCount: teams.length,
    gamesPlayed: BASELINE_COUNTS.gamesPlayedBeforeDec + decGames.length,
    totalGoals,
    totalAssists,
    totalPoints: totalGoals + totalAssists,
  };
}

const HockeyContext = createContext<HockeyContextValue | null>(null);

export function HockeyProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    loadClientState,
    getServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null);

  const {
    isAuthenticated,
    isDemoMode,
    user,
    teams,
    teamMembers,
    schedules,
    feedbacks,
    notices,
  } = state;

  const updateStateWithLevelCheck = (
    updater: (prev: PersistedState) => PersistedState
  ) => {
    const beforeState = loadClientState();
    const beforeLevel = calculateLevelProgress(
      computeSummary(beforeState.teams, beforeState.schedules)
    );
    setStoreState(updater);
    const afterState = loadClientState();
    const afterLevel = calculateLevelProgress(
      computeSummary(afterState.teams, afterState.schedules)
    );
    if (afterLevel.level > beforeLevel.level) {
      setLevelUpEvent({
        id: Date.now(),
        previousLevel: beforeLevel.level,
        newLevel: afterLevel.level,
        tier: afterLevel.tier,
        totalSessions: afterLevel.totalSessions,
      });
    }
  };

  const buildScheduleItem = (
    payload: AddSchedulePayload,
    idxOffset = 0
  ): HockeyScheduleItem => {
    const team = teams.find((t) => t.id === payload.teamId);
    const isOfficial =
      payload.isOfficialSchedule !== undefined
        ? payload.isOfficialSchedule
        : team?.kind === "MANAGED" &&
          resolveTeamRoles(team).includes("TEAM_ADMIN");
    const effectiveKind: TeamKind = isOfficial ? "MANAGED" : "PERSONAL";

    const customParticipants =
      payload.participants && payload.participants.length > 0
        ? payload.participants.map((p) => ({
            userId: p.userId,
            name: p.name,
            position: "",
            rsvpStatus: "GOING" as const,
          }))
        : undefined;

    const resolvedParticipants =
      customParticipants ??
      (isOfficial
        ? [
            {
              userId: user.id,
              name: user.name,
              position: user.position,
              rsvpStatus: "GOING" as const,
            },
          ]
        : undefined);

    const includesCurrentUser = resolvedParticipants
      ? resolvedParticipants.some(
          (p) => p.userId === user.id || p.name === user.name
        )
      : false;

    return {
      id: `sch-${Date.now()}-${idxOffset}`,
      teamId: payload.teamId,
      teamName: team?.name ?? "개인 운동",
      teamKind: effectiveKind,
      title: payload.title,
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      location: payload.location,
      activityType: payload.activityType,
      status: payload.status,
      coachName: payload.coachName?.trim() || undefined,
      curriculum:
        payload.curriculum && payload.curriculum.length > 0
          ? payload.curriculum
          : undefined,
      youtubeUrl: normalizeYoutubeUrl(payload.youtubeUrl),
      participants: resolvedParticipants,
      myRsvp: resolvedParticipants
        ? includesCurrentUser
          ? "GOING"
          : "UNDECIDED"
        : undefined,
      capacity: resolvedParticipants
        ? Math.max(20, resolvedParticipants.length)
        : undefined,
      registeredCount: resolvedParticipants
        ? resolvedParticipants.length
        : undefined,
      isRegistered: includesCurrentUser || !resolvedParticipants,
      game:
        payload.activityType === "GAME" && payload.game
          ? {
              ...payload.game,
              verifiedByAdmin: false,
              rosterStats: isOfficial
                ? (resolvedParticipants ?? [
                    { userId: user.id, name: user.name },
                  ]).map((p) => ({
                    userId: p.userId,
                    userName: p.name,
                    goals: p.userId === user.id ? payload.game!.myGoals : 0,
                    assists: p.userId === user.id ? payload.game!.myAssists : 0,
                    verifiedByAdmin: false,
                    updatedBy: "SELF" as const,
                  }))
                : undefined,
            }
          : undefined,
    };
  };

  const addSchedule = (payload: AddSchedulePayload): HockeyScheduleItem => {
    const newItem = buildScheduleItem(payload, 0);
    updateStateWithLevelCheck((prev) => ({
      ...prev,
      schedules: [...prev.schedules, newItem].sort((a, b) =>
        a.date.localeCompare(b.date)
      ),
    }));
    return newItem;
  };

  const addSchedulesBatch = (
    payloads: AddSchedulePayload[]
  ): HockeyScheduleItem[] => {
    const created = payloads.map((p, idx) => buildScheduleItem(p, idx));
    if (created.length === 0) return [];
    updateStateWithLevelCheck((prev) => ({
      ...prev,
      schedules: [...prev.schedules, ...created].sort((a, b) =>
        a.date.localeCompare(b.date)
      ),
    }));
    return created;
  };

  const updateScheduleYoutubeUrl = (scheduleId: string, youtubeUrl: string) => {
    const normalized = normalizeYoutubeUrl(youtubeUrl);
    setStoreState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((item) =>
        item.id === scheduleId ? { ...item, youtubeUrl: normalized } : item
      ),
    }));
  };

  const deleteSchedule = (id: string) => {
    setStoreState((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((item) => item.id !== id),
    }));
  };

  const toggleAttendance = (id: string) => {
    updateStateWithLevelCheck((prev) => ({
      ...prev,
      schedules: prev.schedules.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: ScheduleStatus =
          item.status === "ATTENDED" ? "UPCOMING" : "ATTENDED";
        return { ...item, status: nextStatus };
      }),
    }));
  };

  const setScheduleRsvp = (id: string, rsvp: "GOING" | "NOT_GOING") => {
    setStoreState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((item) => {
        if (item.id !== id) return item;
        const existing = item.participants ?? [];
        const hasMe = existing.some((p) => p.userId === prev.user.id);
        const nextParticipants = hasMe
          ? existing.map((p) =>
              p.userId === prev.user.id ? { ...p, rsvpStatus: rsvp } : p
            )
          : [
              {
                userId: prev.user.id,
                name: prev.user.name,
                position: prev.user.position,
                rsvpStatus: rsvp,
              },
              ...existing,
            ];
        const goingCount = nextParticipants.filter(
          (p) => p.rsvpStatus === "GOING"
        ).length;
        return {
          ...item,
          myRsvp: rsvp,
          isRegistered: rsvp === "GOING",
          participants: nextParticipants,
          registeredCount: goingCount,
        };
      }),
    }));
  };

  const toggleRegistration = (id: string) => {
    const target = schedules.find((s) => s.id === id);
    if (!target) return;
    setScheduleRsvp(id, target.myRsvp === "GOING" ? "NOT_GOING" : "GOING");
  };

  const updateMyGameStats = (
    scheduleId: string,
    goals: number,
    assists: number,
    gameResult?: {
      ourScore?: number;
      opponentScore?: number;
      outcome: GameOutcome;
    }
  ) => {
    updateStateWithLevelCheck((prev) => ({
      ...prev,
      schedules: prev.schedules.map((item) => {
        if (item.id !== scheduleId || !item.game) return item;
        const nextRoster = item.game.rosterStats?.map((row) =>
          row.userId === "user-kim-hockey"
            ? {
                ...row,
                goals,
                assists,
                updatedBy: "SELF" as const,
                verifiedByAdmin: false,
              }
            : row
        );
        return {
          ...item,
          status: "ATTENDED",
          game: {
            ...item.game,
            ...(gameResult ?? {}),
            myGoals: goals,
            myAssists: assists,
            verifiedByAdmin:
              item.teamKind === "MANAGED" ? false : item.game.verifiedByAdmin,
            rosterStats: nextRoster,
          },
        };
      }),
    }));
  };

  const adminUpdateRosterStat = (
    scheduleId: string,
    userId: string,
    goals: number,
    assists: number,
    verified: boolean
  ) => {
    updateStateWithLevelCheck((prev) => ({
      ...prev,
      schedules: prev.schedules.map((item) => {
        if (item.id !== scheduleId || !item.game?.rosterStats) return item;
        const nextRoster = item.game.rosterStats.map((row) =>
          row.userId === userId
            ? {
                ...row,
                goals,
                assists,
                verifiedByAdmin: verified,
                updatedBy: "ADMIN" as const,
              }
            : row
        );
        const isCurrentUser = userId === "user-kim-hockey";
        return {
          ...item,
          game: {
            ...item.game,
            myGoals: isCurrentUser ? goals : item.game.myGoals,
            myAssists: isCurrentUser ? assists : item.game.myAssists,
            verifiedByAdmin: isCurrentUser ? verified : item.game.verifiedByAdmin,
            rosterStats: nextRoster,
          },
        };
      }),
    }));
  };

  const addPersonalTeam = (payload: AddPersonalTeamPayload) => {
    const teamKind: TeamKind = payload.kind ?? "PERSONAL";
    const newTeam: Team = {
      id: `team-${teamKind.toLowerCase()}-${Date.now()}`,
      name: payload.name,
      englishName: payload.englishName,
      kind: teamKind,
      role: teamKind === "MANAGED" ? (payload.role ?? "MEMBER") : payload.role,
      membershipStatus: teamKind === "MANAGED" ? "APPROVED" : undefined,
      memberCount: teamKind === "MANAGED" ? 1 : undefined,
      description: payload.description.trim(),
      homeRink: payload.homeRink || "직접 등록한 링크장",
      color: payload.color,
      logoUrl: payload.logoUrl,
      sourceSlug: payload.sourceSlug,
      sourceUrl: payload.sourceUrl,
      startedAt: payload.startedAt || "2026-12-01",
      endedAt: payload.endedAt ?? null,
      accentEmoji: "🏒",
    };
    setStoreState((prev) => ({
      ...prev,
      teams: [...prev.teams, newTeam],
    }));
  };

  const addCoachFeedback = (payload: AddCoachFeedbackPayload) => {
    const newFeedback: CoachFeedback = {
      id: `fb-${Date.now()}`,
      ...payload,
      createdAt: "2026-12-01",
    };
    setStoreState((prev) => ({
      ...prev,
      feedbacks: [newFeedback, ...prev.feedbacks],
    }));
  };

  const updateCoachFeedback = (
    id: string,
    updates: {
      category?: FeedbackCategory;
      rating?: 1 | 2 | 3 | 4 | 5;
      comment?: string;
      nextDrill?: string;
    }
  ) => {
    setStoreState((prev) => ({
      ...prev,
      feedbacks: prev.feedbacks.map((f) =>
        f.id === id
          ? {
              ...f,
              ...(updates.category !== undefined ? { category: updates.category } : {}),
              ...(updates.rating !== undefined ? { rating: updates.rating } : {}),
              ...(updates.comment !== undefined ? { comment: updates.comment } : {}),
              ...(updates.nextDrill !== undefined
                ? { nextDrill: updates.nextDrill.trim() || undefined }
                : {}),
            }
          : f
      ),
    }));
  };

  const deleteCoachFeedback = (id: string) => {
    setStoreState((prev) => ({
      ...prev,
      feedbacks: prev.feedbacks.filter((f) => f.id !== id),
    }));
  };

  const addTeamMember = (payload: {
    teamId: string;
    name: string;
    email?: string;
    memberType: StaffRoleType;
    isTeamAdmin?: boolean;
    startedAt: string;
  }) => {
    const trimmedEmail = payload.email?.trim() ?? "";
    const newMember: TeamMemberRecord = {
      id: `tm-${Date.now()}`,
      teamId: payload.teamId,
      name: payload.name.trim(),
      email: trimmedEmail || undefined,
      accountLinked: Boolean(trimmedEmail),
      memberType: payload.memberType,
      isTeamAdmin: payload.isTeamAdmin ?? false,
      startedAt: payload.startedAt || "2026-12-01",
      endedAt: null,
      attendedSessions: 0,
      totalSessions: 0,
      status: "ACTIVE",
    };
    setStoreState((prev) => ({
      ...prev,
      teamMembers: [newMember, ...prev.teamMembers],
    }));
  };

  const updateTeamMember = (
    id: string,
    updates: Partial<
      Pick<
        TeamMemberRecord,
        | "name"
        | "email"
        | "accountLinked"
        | "memberType"
        | "isTeamAdmin"
        | "startedAt"
        | "endedAt"
        | "status"
        | "attendedSessions"
        | "totalSessions"
      >
    >
  ) => {
    setStoreState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    }));
  };

  const removeTeamMember = (id: string) => {
    setStoreState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.filter((m) => m.id !== id),
    }));
  };

  const addNotice = (payload: {
    teamId: string;
    category: NoticeCategory;
    title: string;
    summary: string;
    isPinned?: boolean;
    poll?: Omit<NoticePoll, "votes">;
  }) => {
    const team = teams.find((t) => t.id === payload.teamId);
    const allowPoll = payload.category !== "GENERAL" && Boolean(payload.poll);
    const newNotice: TeamNotice = {
      id: `not-${Date.now()}`,
      teamId: payload.teamId,
      teamName: team?.name ?? "소속 팀",
      category: payload.category,
      title: payload.title.trim(),
      date: "2026-12-01",
      isPinned: Boolean(payload.isPinned),
      author: `${user.name} (팀 관리자)`,
      summary: payload.summary.trim(),
      poll:
        allowPoll && payload.poll
          ? {
              ...payload.poll,
              votes: [],
            }
          : undefined,
    };
    setStoreState((prev) => ({
      ...prev,
      notices: [newNotice, ...prev.notices],
    }));
  };

  const voteNoticePoll = (noticeId: string, choice: NoticeVoteChoice) => {
    setStoreState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => {
        if (n.id !== noticeId || !n.poll || n.poll.isClosed) return n;
        const others = n.poll.votes.filter(
          (v) => v.userId !== prev.user.id && v.name !== prev.user.name
        );
        return {
          ...n,
          poll: {
            ...n.poll,
            votes: [
              ...others,
              { userId: prev.user.id, name: prev.user.name, choice },
            ],
          },
        };
      }),
    }));
  };

  const toggleCloseNoticePoll = (noticeId: string) => {
    setStoreState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) =>
        n.id === noticeId && n.poll
          ? { ...n, poll: { ...n.poll, isClosed: !n.poll.isClosed } }
          : n
      ),
    }));
  };

  const deleteNotice = (noticeId: string) => {
    setStoreState((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== noticeId),
    }));
  };

  const setPrimaryTeam = (teamId: string) => {
    setStoreState((prev) => ({
      ...prev,
      user: { ...prev.user, primaryTeamId: teamId },
    }));
  };

  const setActiveRole = (role: TeamRole) => {
    setStoreState((prev) => ({
      ...prev,
      user: { ...prev.user, activeRole: role },
      teams: prev.teams.map((t, idx) =>
        idx === 0 && t.kind === "MANAGED"
          ? { ...t, role, roles: rolesForSelectedRole(role) }
          : t
      ),
    }));
  };

  const loginWithRole = (role: TeamRole, email?: string) => {
    setStoreState((prev) => ({
      ...prev,
      isAuthenticated: true,
      isDemoMode: false,
      user: {
        ...prev.user,
        name:
          role === "COACH"
            ? "정태훈"
            : "김지현",
        email:
          email?.trim() ||
          (role === "TEAM_ADMIN"
            ? "admin@rinkly.kr"
            : role === "COACH"
              ? "coach@rinkly.kr"
              : "member@rinkly.kr"),
        activeRole: role,
      },
      teams: prev.teams.map((t, idx) =>
        idx === 0 && t.kind === "MANAGED"
          ? { ...t, role, roles: rolesForSelectedRole(role) }
          : t
      ),
    }));
  };

  const loginWithEmail = (rawEmail: string): TeamRole => {
    const normalized = rawEmail.trim().toLowerCase();
    const current = loadClientState();

    let resolvedRole: TeamRole = "MEMBER";
    let resolvedName = "김지현";

    if (normalized === "admin@rinkly.kr") {
      resolvedRole = "TEAM_ADMIN";
      resolvedName = "김지현";
    } else if (
      normalized === "coach@rinkly.kr" ||
      normalized === "th.jung@rinkly.kr"
    ) {
      resolvedRole = "COACH";
      resolvedName = "정태훈";
    } else if (
      normalized === "member@rinkly.kr" ||
      normalized === "jihyun@rinkly.kr"
    ) {
      resolvedRole = "MEMBER";
      resolvedName = "김지현";
    } else {
      const matched = current.teamMembers.find(
        (m) => m.accountLinked && m.email?.toLowerCase() === normalized
      );
      if (matched) {
        resolvedName = matched.name;
        if (
          matched.memberType === "COACH" ||
          matched.memberType === "DIRECTOR"
        ) {
          resolvedRole = "COACH";
        } else if (matched.isTeamAdmin) {
          resolvedRole = "TEAM_ADMIN";
        } else {
          resolvedRole = "MEMBER";
        }
      }
    }

    setStoreState((prev) => ({
      ...prev,
      isAuthenticated: true,
      isDemoMode: false,
      user: {
        ...prev.user,
        name: resolvedName,
        email: normalized || prev.user.email,
        activeRole: resolvedRole,
      },
      teams: prev.teams.map((t, idx) =>
        idx === 0 && t.kind === "MANAGED"
          ? { ...t, role: resolvedRole, roles: rolesForSelectedRole(resolvedRole) }
          : t
      ),
    }));

    return resolvedRole;
  };

  const startDemo = (role: TeamRole = "MEMBER") => {
    setStoreState((prev) => ({
      ...prev,
      isAuthenticated: true,
      isDemoMode: true,
      user: { ...prev.user, activeRole: role },
      teams: prev.teams.map((t, idx) =>
        idx === 0 && t.kind === "MANAGED"
          ? { ...t, role, roles: rolesForSelectedRole(role) }
          : t
      ),
    }));
  };

  const logout = () => {
    setStoreState((prev) => ({
      ...prev,
      isAuthenticated: false,
      isDemoMode: false,
    }));
  };

  const registerMember = (payload: RegisterMemberPayload) => {
    setStoreState((prev) => {
      const nextUser: UserProfile = {
        ...prev.user,
        name: payload.name.trim() || prev.user.name,
        email: payload.email.trim() || prev.user.email,
        position: payload.position || prev.user.position,
        activeRole: payload.role,
      };

      let nextTeams = prev.teams;
      if (payload.teamId && payload.teamId !== "__new__") {
        nextTeams = prev.teams.map((t) =>
          t.id === payload.teamId
            ? {
                ...t,
                role: payload.role,
                roles: rolesForSelectedRole(payload.role),
                membershipStatus: "APPROVED",
              }
            : t
        );
      } else if (payload.newTeamName?.trim()) {
        const added: Team = {
          id: `team-joined-${Date.now()}`,
          name: payload.newTeamName.trim(),
          kind: "MANAGED",
          role: payload.role,
          roles: rolesForSelectedRole(payload.role),
          membershipStatus: "APPROVED",
          memberCount: 1,
          officialTargetSessions: 20,
          description: "",
          homeRink: payload.newTeamRink?.trim() || "링크장 미정",
          color: "#2563EB",
          logoUrl: payload.newTeamLogoUrl,
          startedAt: "2026-12-01",
          endedAt: null,
          accentEmoji: "🏒",
        };
        nextTeams = [added, ...prev.teams];
      } else {
        // Assign selected role to the primary official team membership
        nextTeams = prev.teams.map((t, idx) =>
          idx === 0 && t.kind === "MANAGED"
            ? { ...t, role: payload.role, roles: rolesForSelectedRole(payload.role) }
            : t
        );
      }

      return {
        ...prev,
        isAuthenticated: true,
        isDemoMode: false,
        user: nextUser,
        teams: nextTeams,
      };
    });
  };

  const updateTeamPeriod = (
    teamId: string,
    startedAt: string,
    endedAt: string | null
  ) => {
    setStoreState((prev) => ({
      ...prev,
      teams: prev.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              startedAt: startedAt || undefined,
              endedAt: endedAt || null,
            }
          : team
      ),
    }));
  };

  const resetDemoData = () => {
    memoryState = { ...DEFAULT_STATE, isAuthenticated: true, isDemoMode: true };
    setLevelUpEvent(null);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    }
    listeners.forEach((listener) => listener());
  };

  const summary = useMemo(
    () => computeSummary(teams, schedules),
    [schedules, teams]
  );

  const levelProgress = useMemo(
    () => calculateLevelProgress(summary),
    [summary]
  );

  const primaryTeam = useMemo(
    () => teams.find((t) => t.id === user.primaryTeamId) ?? teams[0],
    [teams, user.primaryTeamId]
  );

  const getRolesForTeam = (teamId: string): TeamRole[] => {
    const team = teams.find((t) => t.id === teamId);
    return resolveTeamRoles(team);
  };

  const canWriteFeedbackForTeam = (teamId: string): boolean => {
    const roles = getRolesForTeam(teamId);
    return roles.includes("COACH");
  };

  const canViewAllFeedbackForTeam = (teamId: string): boolean => {
    const roles = getRolesForTeam(teamId);
    return roles.includes("COACH") || roles.includes("TEAM_ADMIN");
  };

  const adminTeams = useMemo(
    () =>
      teams.filter(
        (t) => t.kind === "MANAGED" && resolveTeamRoles(t).includes("TEAM_ADMIN")
      ),
    [teams]
  );

  const hasAdminTeam = adminTeams.length > 0;

  return (
    <HockeyContext.Provider
      value={{
        isAuthenticated,
        isDemoMode,
        isHydrated,
        loginWithRole,
        loginWithEmail,
        startDemo,
        logout,
        user,
        primaryTeam,
        adminTeams,
        hasAdminTeam,
        getRolesForTeam,
        canWriteFeedbackForTeam,
        canViewAllFeedbackForTeam,
        teams,
        teamMembers,
        schedules,
        feedbacks,
        notices,
        invoices: INITIAL_INVOICES,
        addSchedule,
        addSchedulesBatch,
        updateScheduleYoutubeUrl,
        deleteSchedule,
        toggleAttendance,
        toggleRegistration,
        setScheduleRsvp,
        updateMyGameStats,
        adminUpdateRosterStat,
        addPersonalTeam,
        updateTeamPeriod,
        addTeamMember,
        updateTeamMember,
        removeTeamMember,
        addNotice,
        voteNoticePoll,
        toggleCloseNoticePoll,
        deleteNotice,
        addCoachFeedback,
        updateCoachFeedback,
        deleteCoachFeedback,
        registerMember,
        setActiveRole,
        setPrimaryTeam,
        resetDemoData,
        levelProgress,
        levelUpEvent,
        dismissLevelUp: () => setLevelUpEvent(null),
        summary,
      }}
    >
      {children}
    </HockeyContext.Provider>
  );
}

export function useHockey() {
  const ctx = useContext(HockeyContext);
  if (!ctx) {
    throw new Error("useHockey must be used inside HockeyProvider");
  }
  return ctx;
}
