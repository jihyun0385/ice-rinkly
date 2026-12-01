export interface HockeyTier {
  id: string;
  name: string;
  englishName: string;
  minLevel: number;
  emoji: string;
  badgeColor: string;
  barColor: string;
  description: string;
}

export interface HockeyBadge {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
}

export interface LevelProgress {
  level: number;
  totalSessions: number;
  currentLevelSessions: number;
  nextLevelSessions: number;
  remainingSessions: number;
  progressPercent: number;
  tier: HockeyTier;
  nextTier: HockeyTier | null;
  breakdown: {
    officialAttendanceCount: number;
    personalActivityCount: number;
  };
  badges: HockeyBadge[];
}

export const SESSIONS_PER_LEVEL = 5;

export const HOCKEY_TIERS: HockeyTier[] = [
  {
    id: "baby",
    name: "하키아가",
    englishName: "Hockey Baby",
    minLevel: 1,
    emoji: "🍼",
    badgeColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    barColor: "#64748B",
    description: "링크장에 첫 발을 내디딘 갓난 하키 새싹",
  },
  {
    id: "harini",
    name: "하린이",
    englishName: "Hockey Kid",
    minLevel: 3,
    emoji: "🐣",
    badgeColor: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
    barColor: "#0EA5E9",
    description: "장비 착용도 익숙해지고 빙판이 재밌어진 하키 어린이",
  },
  {
    id: "hockeyer",
    name: "하키러",
    englishName: "Hockeyer",
    minLevel: 5,
    emoji: "⛸️",
    badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
    barColor: "#2563EB",
    description: "정기 훈련과 경기를 꾸준히 뛰는 어엿한 하키인",
  },
  {
    id: "mania",
    name: "하키매니아",
    englishName: "Hockey Mania",
    minLevel: 8,
    emoji: "🔥",
    badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300",
    barColor: "#6366F1",
    description: "캘린더가 링크장 일정으로 가득한 열정 하키러",
  },
  {
    id: "gosu",
    name: "하키고수",
    englishName: "Hockey Pro",
    minLevel: 11,
    emoji: "🏒",
    badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    barColor: "#F59E0B",
    description: "어느 팀에 가도 인정받는 빙판 위 실력자",
  },
  {
    id: "master",
    name: "하키장인",
    englishName: "Hockey Master",
    minLevel: 15,
    emoji: "⚡",
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    barColor: "#10B981",
    description: "출석과 경기력 모두 경지에 오른 베테랑 장인",
  },
  {
    id: "god",
    name: "하키신",
    englishName: "Hockey God",
    minLevel: 20,
    emoji: "👑",
    badgeColor: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300",
    barColor: "#E11D48",
    description: "링크장을 지배하는 전설의 아이스하키 신",
  },
];

export function calculateLevelProgress(params: {
  managedAttendedTotal: number;
  personalAttendedTotal: number;
  totalGoals: number;
  totalAssists: number;
  teamCount: number;
  gamesPlayed: number;
}): LevelProgress {
  const totalSessions =
    params.managedAttendedTotal + params.personalAttendedTotal;
  const level = Math.floor(totalSessions / SESSIONS_PER_LEVEL) + 1;
  const currentLevelSessions = totalSessions % SESSIONS_PER_LEVEL;
  const nextLevelSessions = SESSIONS_PER_LEVEL;
  const remainingSessions = nextLevelSessions - currentLevelSessions;
  const progressPercent = Math.round(
    (currentLevelSessions / nextLevelSessions) * 100
  );

  let tierIndex = 0;
  for (let i = 0; i < HOCKEY_TIERS.length; i++) {
    if (level >= HOCKEY_TIERS[i].minLevel) {
      tierIndex = i;
    }
  }
  const tier = HOCKEY_TIERS[tierIndex];
  const nextTier = HOCKEY_TIERS[tierIndex + 1] ?? null;

  const badges: HockeyBadge[] = [
    {
      id: "attendance-20",
      title: "개근의 시작",
      description: "누적 출석·운동 20회 이상 달성",
      emoji: "🔥",
      unlocked: totalSessions >= 20,
    },
    {
      id: "attendance-35",
      title: "링크장 단골",
      description: "누적 출석·운동 35회 이상 달성",
      emoji: "🏟️",
      unlocked: totalSessions >= 35,
    },
    {
      id: "multi-team",
      title: "멀티팀 플레이어",
      description: "3개 이상 팀(공식+개인)에서 활동",
      emoji: "🤝",
      unlocked: params.teamCount >= 3,
    },
    {
      id: "assist-king",
      title: "패스 마스터",
      description: "누적 어시스트(A) 5개 이상 달성",
      emoji: "🎯",
      unlocked: params.totalAssists >= 5,
    },
    {
      id: "goal-machine",
      title: "스나이퍼",
      description: "누적 10골(G) 이상 기록",
      emoji: "🚨",
      unlocked: params.totalGoals >= 10,
    },
    {
      id: "game-veteran",
      title: "실전 파이터",
      description: "공식·개인 경기 10경기 이상 출전",
      emoji: "🥊",
      unlocked: params.gamesPlayed >= 10,
    },
  ];

  return {
    level,
    totalSessions,
    currentLevelSessions,
    nextLevelSessions,
    remainingSessions,
    progressPercent,
    tier,
    nextTier,
    breakdown: {
      officialAttendanceCount: params.managedAttendedTotal,
      personalActivityCount: params.personalAttendedTotal,
    },
    badges,
  };
}
