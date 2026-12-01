export type TeamKind = "MANAGED" | "PERSONAL";

export type TeamRole = "MEMBER" | "COACH" | "TEAM_ADMIN";

export type MembershipStatus = "APPROVED" | "PENDING" | "REJECTED";

export type FeedbackCategory =
  | "스케이팅"
  | "슈팅"
  | "패스·시야"
  | "포지셔닝"
  | "체력·컨디션"
  | "종합";

export interface CoachFeedback {
  id: string;
  scheduleId: string;
  teamId: string;
  memberId: string;
  memberName: string;
  coachName: string;
  category: FeedbackCategory;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  nextDrill?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  position: string;
  jerseyNumber: number;
  activeRole: TeamRole;
  primaryTeamId?: string;
}

export type ActivityType = "TRAINING" | "GAME" | "PRACTICE" | "GUEST";

export type ScheduleStatus = "UPCOMING" | "ATTENDED" | "ABSENT" | "CANCELLED";

export type GameOutcome = "WIN" | "DRAW" | "LOSS" | "PENDING";

export type GameType =
  | "친선 경기"
  | "대회"
  | "리그전"
  | "토너먼트"
  | "자체전"
  | "용병 경기"
  | "친선전";

export interface Team {
  id: string;
  name: string;
  englishName?: string;
  kind: TeamKind;
  description: string;
  homeRink: string;
  color: string;
  logoUrl?: string;
  sourceSlug?: string;
  sourceUrl?: string;
  startedAt?: string; // YYYY-MM-DD (활동 시작일)
  endedAt?: string | null; // YYYY-MM-DD (활동 종료일, null/undefined면 현재 활동 중)
  role?: TeamRole; // Primary role for MANAGED teams
  roles?: TeamRole[]; // Multi-role per team (e.g. ["MEMBER", "TEAM_ADMIN"] or ["MEMBER", "COACH"])
  membershipStatus?: MembershipStatus; // Only for MANAGED teams
  memberCount?: number; // Only for MANAGED teams
  officialTargetSessions?: number; // Denominator for official attendance rate
  accentEmoji: string;
}

export interface PlayerGameStat {
  userId: string;
  userName: string;
  jerseyNumber?: number;
  goals: number;
  assists: number;
  verifiedByAdmin?: boolean;
  updatedBy: "SELF" | "ADMIN";
}

export interface GameDetails {
  gameType: GameType;
  competitionName?: string; // 대회명 · 리그명 (예: 2026 서울시장배 아이스하키 대회)
  opponent: string;
  ourScore?: number;
  opponentScore?: number;
  outcome: GameOutcome;
  myGoals: number;
  myAssists: number;
  verifiedByAdmin?: boolean;
  rosterStats?: PlayerGameStat[]; // For managed team admin review
}

export type RsvpStatus = "GOING" | "NOT_GOING" | "UNDECIDED";

export interface ScheduleParticipant {
  userId: string;
  name: string;
  position: string;
  rsvpStatus: "GOING" | "NOT_GOING";
}

export interface HockeyScheduleItem {
  id: string;
  teamId: string;
  teamName: string;
  teamKind: TeamKind;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
  activityType: ActivityType;
  status: ScheduleStatus;
  coachName?: string; // 담당 코치 · 감독
  curriculum?: string[]; // 수업 내용 / 훈련 커리큘럼
  youtubeUrl?: string; // 훈련 · 경기 다시보기 유튜브 링크
  participants?: ScheduleParticipant[]; // 참가 신청 팀원 명단
  myRsvp?: RsvpStatus; // 내 참가 여부
  capacity?: number;
  registeredCount?: number;
  isRegistered?: boolean;
  memo?: string;
  game?: GameDetails;
}

export type NoticeVoteChoice = "GOING" | "NOT_GOING" | "MAYBE";

export interface NoticePollVote {
  userId: string;
  name: string;
  choice: NoticeVoteChoice;
}

export interface NoticePoll {
  title: string;
  competitionName?: string;
  division?: string;
  location?: string;
  deadline: string; // YYYY-MM-DD
  isClosed?: boolean;
  votes: NoticePollVote[];
}

export type NoticeCategory = "GENERAL" | "TOURNAMENT" | "EVENT";

export interface TeamNotice {
  id: string;
  teamId: string;
  teamName: string;
  category?: NoticeCategory;
  title: string;
  date: string;
  isPinned: boolean;
  author: string;
  summary: string;
  poll?: NoticePoll;
}

export interface FeeInvoice {
  id: string;
  teamId: string;
  teamName: string;
  title: string;
  amount: number;
  dueDate: string;
  paidAt?: string;
  method: "계좌이체" | "자동결제(예정)";
  status: "PAID" | "UNPAID";
}

export interface MonthlyTrendPoint {
  month: string;
  managedRate: number;
  managedSessions: number;
  personalSessions: number;
  points: number;
}

export type StaffRoleType = "MEMBER" | "COACH" | "DIRECTOR";

export interface TeamMemberRecord {
  id: string;
  teamId: string;
  name: string;
  email?: string;
  accountLinked: boolean;
  memberType: StaffRoleType;
  isTeamAdmin?: boolean;
  startedAt: string; // YYYY-MM-DD
  endedAt?: string | null; // null = 활동 중
  attendedSessions: number;
  totalSessions: number;
  status: "ACTIVE" | "PENDING" | "ENDED";
}
