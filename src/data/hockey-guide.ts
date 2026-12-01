export interface GearStep {
  step: number;
  id: string;
  name: string;
  englishName: string;
  part: "하체" | "상체" | "마무리";
  emoji: string;
  howTo: string;
  tip: string;
}

export type RuleCategory =
  | "기본 경기"
  | "오프사이드 · 아이싱"
  | "주요 페널티"
  | "골 · 페이스오프";

export interface HockeyRuleItem {
  id: string;
  category: RuleCategory;
  title: string;
  englishTitle: string;
  badge: string;
  badgeTone: "blue" | "amber" | "rose" | "emerald";
  summary: string;
  example: string;
}

export interface HockeyTermItem {
  id: string;
  term: string;
  english: string;
  category: "스케이팅" | "전술 · 경기" | "장비 · 링크";
  meaning: string;
}

export const GEAR_DRESSING_STEPS: GearStep[] = [
  {
    step: 1,
    id: "base-jock",
    name: "이너웨어 & 낭심보호대",
    englishName: "Base Layer & Jock / Jill",
    part: "하체",
    emoji: "🩳",
    howTo:
      "땀 흡수가 잘 되는 기능성 상·하의를 먼저 입고, 보호 컵이 들어간 낭심보호대(또는 벨크로 숏팬츠)를 착용합니다.",
    tip: "양말을 고정하는 벨크로(찍찍이)가 바깥쪽을 향하도록 입으면 다음 단계에서 하키 양말을 쉽게 고정할 수 있어요.",
  },
  {
    step: 2,
    id: "shinguard-socks",
    name: "신가드 & 하키 양말",
    englishName: "Shin Guards & Hockey Socks",
    part: "하체",
    emoji: "🦵",
    howTo:
      "무릎 중앙이 신가드 컵 정중앙에 오도록 착용한 뒤, 그 위로 하키 양말을 올려 낭심보호대 벨크로에 부착합니다.",
    tip: "투명 신가드 테이프를 무릎 바로 아래와 발목 위 두 곳에 가볍게 감아두면 움직일 때 신가드가 돌아가지 않습니다. 너무 세게 감으면 혈액순환을 방해해요!",
  },
  {
    step: 3,
    id: "pants",
    name: "하키 팬츠 (바지)",
    englishName: "Hockey Pants / Breezers",
    part: "하체",
    emoji: "👖",
    howTo:
      "스케이트를 신기 전에 반드시 하키 팬츠를 먼저 입고, 허리 버클과 끈을 조여줍니다.",
    tip: "바지 밑단이 신가드 무릎 위를 살짝 덮는 길이가 가장 이상적입니다. 서스펜더(멜빵)를 쓰면 바지가 흘러내리지 않아 편해요.",
  },
  {
    step: 4,
    id: "skates",
    name: "스케이트",
    englishName: "Ice Skates",
    part: "하체",
    emoji: "⛸️",
    howTo:
      "뒤꿈치를 스케이트 끝까지 밀어 넣은 뒤, 발등은 적당히·발목 꺾이는 부분(상단 2~3칸)은 단단하게 조여 묶습니다.",
    tip: "신가드 밑단을 스케이트 혀(텅) 바깥으로 덮을지(Flop in), 안으로 넣을지(Flop out)는 개인 취향이지만, 입문자는 바깥으로 덮는 쪽이 발목 보호에 유리합니다.",
  },
  {
    step: 5,
    id: "shoulder",
    name: "숄더패드 (어깨 보호대)",
    englishName: "Shoulder Pads",
    part: "상체",
    emoji: "🛡️",
    howTo:
      "머리 위로 뒤집어쓰듯 착용한 뒤 가슴·허리 옆 벨크로 스트랩을 몸에 밀착되도록 고정합니다.",
    tip: "쇄골과 가슴 중앙(흉골) 패드가 정중앙에 위치하는지 확인하세요. 너무 크면 고개를 돌릴 때 헬멧과 부딪힐 수 있어요.",
  },
  {
    step: 6,
    id: "elbow",
    name: "엘보우패드 (팔꿈치 보호대)",
    englishName: "Elbow Pads",
    part: "상체",
    emoji: "💪",
    howTo:
      "좌우(L/R) 표시를 확인하고 팔꿈치 뼈가 컵 정중앙에 들어가도록 끼운 뒤 스트랩을 채웁니다.",
    tip: "팔을 구부렸다 폈을 때 패드가 흘러내리지 않을 정도로만 조여주세요. 숄더패드 이두근 패드와 빈틈이 없어야 안전합니다.",
  },
  {
    step: 7,
    id: "neck-jersey",
    name: "목보호대 & 저지 (유니폼)",
    englishName: "Neck Guard & Jersey",
    part: "상체",
    emoji: "👕",
    howTo:
      "목보호대(넥가드)를 착용한 뒤, 그 위로 팀 저지를 입어 상체 보호대를 모두 덮어줍니다.",
    tip: "저지를 입을 때 팔 소매가 엘보우패드에 걸리기 쉬우니, 양팔을 먼저 끝까지 끼운 다음 머리를 넣으면 편합니다.",
  },
  {
    step: 8,
    id: "helmet",
    name: "헬멧 (케이지 / 바이저)",
    englishName: "Helmet",
    part: "마무리",
    emoji: "⛑️",
    howTo:
      "이마 눈썹 위 손가락 1~2개 정도 올라오도록 깊게 쓰고, 턱끈(Chin Strap)을 턱에 밀착되도록 채웁니다.",
    tip: "고개를 좌우로 흔들었을 때 헬멧이 따로 놀지 않아야 합니다. 동호회·입문 단계에서는 안면 전체를 막아주는 풀 케이지(철망) 착용을 강력 권장합니다.",
  },
  {
    step: 9,
    id: "gloves-stick",
    name: "글러브 & 스틱",
    englishName: "Gloves & Stick",
    part: "마무리",
    emoji: "🏒",
    howTo:
      "링크에 들어가기 직전 글러브를 착용하고, 블레이드와 손잡이 테이핑 상태를 확인한 스틱을 챙깁니다.",
    tip: "스틱 길이는 스케이트를 신은 상태에서 수직으로 세웠을 때 턱~코 사이 높이가 기본입니다. 빙판 진입 전 스케이트 가드(날집)를 꼭 빼세요!",
  },
];

export const GEAR_COMMON_MISTAKES = [
  {
    title: "팬츠보다 스케이트를 먼저 신는 실수",
    desc: "일부 지퍼형 바지가 아니면 스케이트를 신은 상태에서는 하키 팬츠가 발을 통과하지 못합니다. 반드시 팬츠 → 스케이트 순서를 지키세요.",
  },
  {
    title: "스케이트 날집(가드)을 안 빼고 빙판 진입",
    desc: "가장 흔하면서도 크게 넘어지기 쉬운 실수입니다! 링크 문 앞 벤치에서 일어서기 직전 날집 제거를 습관화하세요.",
  },
  {
    title: "신가드 테이프를 너무 꽉 감는 경우",
    desc: "종아리에 피가 통하지 않아 경기 중 금방 쥐가 날 수 있습니다. 무릎 아래·발목 위를 1~2바퀴만 가볍게 고정해도 충분합니다.",
  },
];

export const HOCKEY_RULES: HockeyRuleItem[] = [
  {
    id: "rule-team-time",
    category: "기본 경기",
    title: "경기 인원 & 피리어드 구성",
    englishTitle: "Players & Periods",
    badge: "기본 규칙",
    badgeTone: "blue",
    summary:
      "한 팀당 빙판 위에 골리(G) 1명 + 스케이터 5명(공격수 3명, 수비수 2명) 총 6명이 출전합니다. 정식 경기는 20분 × 3피리어드로 진행되며, 동호회 친선전은 보통 15분 러닝타임 × 3피리어드로 운영됩니다.",
    example:
      "경기 중에도 인플레이 상태에서 수시로 선수 교체(라인 체인지)가 가능하며, 보통 45~60초마다 빠르게 교대합니다.",
  },
  {
    id: "rule-offside",
    category: "오프사이드 · 아이싱",
    title: "오프사이드",
    englishTitle: "Offside",
    badge: "플레이 중단",
    badgeTone: "amber",
    summary:
      "공격 팀 선수가 퍽보다 먼저 상대 수비 구역(어택킹 존)의 블루라인을 완전히 넘어간 상태에서 퍽이 들어오면 오프사이드가 선언됩니다.",
    example:
      "내 양쪽 스케이트가 블루라인을 이미 다 넘었는데, 동료가 뒤에서 퍽을 패스해 주면 휘슬이 울리고 뉴트럴 존에서 페이스오프를 합니다.",
  },
  {
    id: "rule-delayed-offside",
    category: "오프사이드 · 아이싱",
    title: "지연 오프사이드 (태그업)",
    englishTitle: "Delayed Offside / Tag-up",
    badge: "태그업 복귀",
    badgeTone: "amber",
    summary:
      "공격수가 먼저 들어간 상태에서 퍽이 어택킹 존으로 들어가더라도, 공격 팀이 퍽을 건드리지 않고 전원 블루라인 바깥으로 나왔다가 다시 들어가면(태그업) 경기가 계속 진행됩니다.",
    example:
      "심판이 한 팔을 들어 올리며 '오프사이드!'를 외치면 퍽을 쫓지 말고 즉시 블루라인을 밟고 빠져나오세요.",
  },
  {
    id: "rule-icing",
    category: "오프사이드 · 아이싱",
    title: "아이싱",
    englishTitle: "Icing",
    badge: "수비 존 페이스오프",
    badgeTone: "amber",
    summary:
      "자기 진영(센터 레드라인 뒤쪽)에서 강하게 친 퍽이 누구에게도 맞지 않고 상대 골라인을 그대로 넘어가면 아이싱이 선언됩니다.",
    example:
      "아이싱이 선언되면 반칙한 팀의 수비 존에서 페이스오프를 하며, 아이싱을 범한 팀은 선수를 교체할 수 없습니다. (단, 페널티 킬링 중 수적 열세일 때는 아이싱 면제!)",
  },
  {
    id: "rule-penalty-system",
    category: "주요 페널티",
    title: "페널티 & 파워플레이 (PP / PK)",
    englishTitle: "Penalties & Power Play",
    badge: "2분 퇴장",
    badgeTone: "rose",
    summary:
      "일반 반칙(마이너 페널티)을 범하면 2분간 페널티 박스로 퇴장합니다. 이때 상대 팀은 수적 우세(5 vs 4)인 파워플레이(PP), 반칙한 팀은 페널티킬링(PK) 상황이 됩니다.",
    example:
      "파워플레이 중 상대가 골을 넣으면 2분이 다 지나지 않았더라도 마이너 페널티는 즉시 종료되고 선수가 복귀합니다.",
  },
  {
    id: "rule-tripping",
    category: "주요 페널티",
    title: "트리핑",
    englishTitle: "Tripping",
    badge: "2분 마이너",
    badgeTone: "rose",
    summary:
      "스틱이나 다리·무릎 등을 이용해 상대 선수의 발을 걸어 넘어뜨리는 반칙입니다. 동호회 경기에서 가장 자주 나오는 반칙 중 하나입니다.",
    example:
      "뒤에서 상대의 퍽을 뺏으려다 스틱 블레이드가 상대 스케이트 사이에 걸려 넘어지면 트리핑이 선언됩니다.",
  },
  {
    id: "rule-hooking-slashing",
    category: "주요 페널티",
    title: "후킹 & 슬래싱",
    englishTitle: "Hooking & Slashing",
    badge: "2분 마이너",
    badgeTone: "rose",
    summary:
      "후킹은 스틱 끝으로 상대 몸·팔·허리를 걸어 속도를 늦추는 반칙이며, 슬래싱은 스틱으로 상대의 몸이나 스틱을 강하게 내리치는 반칙입니다.",
    example:
      "퍽을 치려는 의도였더라도 상대의 글러브나 팔을 스틱으로 내리치면 슬래싱 페널티가 부과됩니다.",
  },
  {
    id: "rule-high-stick",
    category: "주요 페널티",
    title: "하이 스티킹",
    englishTitle: "High-Sticking",
    badge: "2분 / 4분 페널티",
    badgeTone: "rose",
    summary:
      "스틱을 상대 어깨 높이 이상으로 들어 상대의 얼굴이나 머리를 치는 반칙입니다. 출혈이 발생하면 4분(더블 마이너) 페널티가 주어집니다.",
    example:
      "또한 골대 크로스바보다 높은 위치에서 스틱으로 퍽을 건드려 골이 들어가면 득점이 인정되지 않습니다.",
  },
  {
    id: "rule-interference",
    category: "주요 페널티",
    title: "인터피어런스 (진로 방해)",
    englishTitle: "Interference",
    badge: "2분 마이너",
    badgeTone: "rose",
    summary:
      "퍽을 소유하고 있지 않은 상대 선수의 이동 경로를 고의로 막거나 몸으로 부딪혀 방해하는 반칙입니다.",
    example:
      "동호회(논체크) 경기에서는 보디체킹 자체가 금지되므로, 퍽 없는 상대를 밀거나 진로를 막지 않도록 주의해야 합니다.",
  },
  {
    id: "rule-too-many-men",
    category: "주요 페널티",
    title: "투 매니 멘 (인원 초과)",
    englishTitle: "Too Many Men on the Ice",
    badge: "벤치 마이너 2분",
    badgeTone: "rose",
    summary:
      "선수 교체 과정에서 빙판 위에 규정 인원(골리 포함 6명)보다 많은 선수가 동시에 플레이에 관여하면 팀 벤치 페널티가 선언됩니다.",
    example:
      "교체해 들어올 동료가 벤치 근처(약 1.5m 이내)까지 충분히 다가온 뒤에 빙판으로 뛰어나가야 안전합니다.",
  },
  {
    id: "rule-crease",
    category: "골 · 페이스오프",
    title: "골 크리즈 & 골리 보호",
    englishTitle: "Goal Crease & Goaltender Interference",
    badge: "득점 취소 가능",
    badgeTone: "emerald",
    summary:
      "골대 앞 파란 반원 구역(골 크리즈)은 골리의 보호 구역입니다. 공격수가 크리즈 안에서 골리의 시야나 움직임을 방해하면 득점이 취소되거나 페널티가 선언됩니다.",
    example:
      "골대 앞 리바운드 싸움을 할 때는 스케이트가 파란 반원 바깥선에 걸치도록 자리 잡는 것이 정석입니다.",
  },
  {
    id: "rule-faceoff",
    category: "골 · 페이스오프",
    title: "페이스오프 기본 예절",
    englishTitle: "Face-off",
    badge: "경기 재개",
    badgeTone: "emerald",
    summary:
      "경기 시작, 득점 후, 오프사이드·아이싱·골리 캐치 등으로 경기가 중단되면 지정된 페이스오프 스팟에 심판이 퍽을 떨어뜨려 경기를 재개합니다.",
    example:
      "센터(C) 두 명만 원 안에 들어가 스틱을 바닥에 대고 대기하며, 나머지 선수들은 퍽이 얼음에 닿기 전까지 서클 바깥선을 넘어가면 안 됩니다.",
  },
];

export const HOCKEY_TERMS: HockeyTermItem[] = [
  {
    id: "term-edge",
    term: "인사이드 / 아웃사이드 엣지",
    english: "Inside / Outside Edge",
    category: "스케이팅",
    meaning:
      "스케이트 날의 안쪽 면(인엣지)과 바깥쪽 면(아웃엣지). 코너링과 급정지(하키스톱)의 핵심 감각입니다.",
  },
  {
    id: "term-crossover",
    term: "크로스오버",
    english: "Crossover",
    category: "스케이팅",
    meaning:
      "곡선 구간에서 바깥발을 안쪽발 위로 교차해 디디며 속도를 유지·가속하는 스케이팅 기술입니다.",
  },
  {
    id: "term-hockey-stop",
    term: "하키스톱",
    english: "Hockey Stop",
    category: "스케이팅",
    meaning:
      "두 스케이트 날을 진행 방향과 수직으로 세워 얼음을 깎으며 급제동하는 기본 정지 기술입니다.",
  },
  {
    id: "term-breakout",
    term: "브레이크아웃",
    english: "Breakout",
    category: "전술 · 경기",
    meaning:
      "우리 수비 구역(D-Zone)에서 퍽을 확보한 뒤 조직적인 패스로 공격 구역으로 빠져나가는 전개 전술입니다.",
  },
  {
    id: "term-backcheck",
    term: "백체킹 / 포체킹",
    english: "Backchecking / Forechecking",
    category: "전술 · 경기",
    meaning:
      "백체킹은 상대 역습 시 빠르게 수비로 복귀해 압박하는 것, 포체킹은 상대 수비 진영에서부터 강하게 압박해 퍽을 빼앗는 플레이입니다.",
  },
  {
    id: "term-slot",
    term: "슬롯",
    english: "The Slot",
    category: "장비 · 링크",
    meaning:
      "골대 정면 양쪽 페이스오프 서클 사이의 황금 득점 구역. 슈팅 성공률이 가장 높아 공격·수비 모두 치열하게 지키는 자리입니다.",
  },
  {
    id: "term-onetimer",
    term: "원타이머",
    english: "One-Timer",
    category: "전술 · 경기",
    meaning:
      "동료의 패스를 멈춰 잡지 않고, 퍽이 오는 타이밍에 맞춰 곧바로 슈팅으로 연결하는 고급 기술입니다.",
  },
  {
    id: "term-screen",
    term: "스크린",
    english: "Screen",
    category: "전술 · 경기",
    meaning:
      "공격수가 크리즈 바깥쪽 골리 정면에 서서 슈터의 퍽이 보이지 않도록 골리의 시야를 가려주는 플레이입니다.",
  },
  {
    id: "term-tape-to-tape",
    term: "테이프 투 테이프",
    english: "Tape-to-Tape",
    category: "전술 · 경기",
    meaning:
      "내 스틱 블레이드 테이프에서 동료의 스틱 블레이드 테이프로 오차 없이 정확하게 꽂히는 패스를 뜻합니다.",
  },
  {
    id: "term-flex",
    term: "스틱 플렉스",
    english: "Stick Flex",
    category: "장비 · 링크",
    meaning:
      "스틱 샤프트가 휘어지는 강도(숫자가 낮을수록 잘 휨). 보통 본인 몸무게(kg)와 비슷하거나 약간 낮은 수치로 입문합니다.",
  },
];
