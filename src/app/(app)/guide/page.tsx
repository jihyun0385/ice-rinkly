"use client";

import React, { useMemo, useState } from "react";
import {
  GEAR_COMMON_MISTAKES,
  GEAR_DRESSING_STEPS,
  HOCKEY_RULES,
  HOCKEY_TERMS,
  type RuleCategory,
} from "@/data/hockey-guide";
import { CheckCircleIcon } from "@/components/ui/icons";

const RULE_CATEGORIES: Array<"ALL" | RuleCategory> = [
  "ALL",
  "기본 경기",
  "오프사이드 · 아이싱",
  "주요 페널티",
  "골 · 페이스오프",
];

const BADGE_STYLES = {
  blue: "bg-blue-50 text-accent dark:bg-secondary/20 dark:text-secondary",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300",
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
} as const;

export default function HockeyGuidePage() {
  const [activeTab, setActiveTab] = useState<"GEAR" | "RULES" | "RINK">("GEAR");
  const [checkedGearIds, setCheckedGearIds] = useState<string[]>([]);
  const [ruleCategory, setRuleCategory] = useState<"ALL" | RuleCategory>("ALL");
  const [ruleQuery, setRuleQuery] = useState("");
  const [termQuery, setTermQuery] = useState("");

  const toggleGearCheck = (id: string) => {
    setCheckedGearIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const checkedCount = checkedGearIds.length;
  const totalGearCount = GEAR_DRESSING_STEPS.length;
  const gearProgress = Math.round((checkedCount / totalGearCount) * 100);

  const filteredRules = useMemo(() => {
    const q = ruleQuery.trim().toLowerCase();
    return HOCKEY_RULES.filter((rule) => {
      if (ruleCategory !== "ALL" && rule.category !== ruleCategory) return false;
      if (!q) return true;
      return (
        rule.title.toLowerCase().includes(q) ||
        rule.englishTitle.toLowerCase().includes(q) ||
        rule.summary.toLowerCase().includes(q) ||
        rule.example.toLowerCase().includes(q)
      );
    });
  }, [ruleCategory, ruleQuery]);

  const filteredTerms = useMemo(() => {
    const q = termQuery.trim().toLowerCase();
    if (!q) return HOCKEY_TERMS;
    return HOCKEY_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.english.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q)
    );
  }, [termQuery]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">하키 가이드</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            무장 착용 순서부터 경기 룰, 링크 구조와 실전 용어까지 한곳에서 바로 찾아보세요.
          </p>
        </div>

        {/* Section Tabs */}
        <div className="inline-flex self-start rounded-2xl border border-slate-200/80 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:self-auto">
          {(
            [
              { key: "GEAR", label: "🛡️ 무장 착용법" },
              { key: "RULES", label: "📖 하키 룰" },
              { key: "RINK", label: "🏒 링크 · 용어" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === tab.key
                  ? "bg-accent text-white shadow-2xs dark:bg-secondary dark:text-[#101820]"
                  : "text-slate-600 hover:text-primary dark:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Gear Wearing Order + Checklist */}
      {activeTab === "GEAR" && (
        <div className="space-y-6">
          {/* Interactive Checklist Progress Banner */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-primary">
                  무장 착용 순서 & 준비 체크리스트
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  하체 → 상체 → 마무리 순서대로 착용하세요. 항목을 클릭해 짐 싸기 체크리스트로 활용할 수 있습니다.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-accent dark:text-secondary">
                  {checkedCount} / {totalGearCount} 완료
                </span>
                {checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedGearIds([])}
                    className="text-xs font-semibold text-slate-400 hover:text-primary"
                  >
                    체크 초기화
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300 dark:bg-secondary"
                style={{ width: `${gearProgress}%` }}
              />
            </div>

            {checkedCount === totalGearCount && (
              <p className="mt-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                ✓ 모든 무장 준비가 완료되었습니다! 빙판에 들어가기 전 스케이트 날집(가드)만 잊지 말고 빼세요!
              </p>
            )}
          </section>

          {/* 9-Step Gear Cards */}
          <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {GEAR_DRESSING_STEPS.map((gear) => {
              const checked = checkedGearIds.includes(gear.id);
              const partBadge =
                gear.part === "하체"
                  ? "bg-blue-50 text-accent dark:bg-secondary/20 dark:text-secondary"
                  : gear.part === "상체"
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                    : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300";

              return (
                <button
                  key={gear.id}
                  type="button"
                  onClick={() => toggleGearCheck(gear.id)}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
                    checked
                      ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-500/10"
                      : "border-slate-200/80 bg-white hover:border-secondary hover:shadow-xs dark:border-slate-800 dark:bg-[#131d28]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface text-xs font-extrabold text-primary dark:bg-[#0d151e]">
                          {gear.step}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${partBadge}`}
                        >
                          {gear.part}
                        </span>
                      </div>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                          checked
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 text-transparent group-hover:border-slate-400 dark:border-slate-600"
                        }`}
                      >
                        <CheckCircleIcon className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xl">{gear.emoji}</span>
                      <div>
                        <h3 className="text-sm font-extrabold text-primary">
                          {gear.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {gear.englishName}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {gear.howTo}
                    </p>
                  </div>

                  <div className="mt-3.5 rounded-xl bg-surface/80 p-3 text-[11px] leading-relaxed text-slate-600 dark:bg-[#0d151e] dark:text-slate-300">
                    <span className="font-extrabold text-accent dark:text-secondary">
                      TIP ·{" "}
                    </span>
                    {gear.tip}
                  </div>
                </button>
              );
            })}
          </section>

          {/* Beginner Common Mistakes */}
          <section className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
            <h2 className="text-sm font-extrabold text-amber-900 dark:text-amber-300">
              ⚠️ 입문자가 자주 하는 무장 실수 TOP 3
            </h2>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {GEAR_COMMON_MISTAKES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-amber-200/70 bg-white/90 p-3.5 dark:border-amber-500/20 dark:bg-[#131d28]"
                >
                  <p className="text-xs font-extrabold text-primary">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Hockey Rules Lookup */}
      {activeTab === "RULES" && (
        <div className="space-y-4">
          {/* Category Filter + Search */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="flex flex-wrap items-center gap-1.5">
              {RULE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setRuleCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    ruleCategory === cat
                      ? "bg-accent text-white dark:bg-secondary dark:text-[#101820]"
                      : "bg-surface text-slate-600 hover:text-primary dark:bg-[#0d151e] dark:text-slate-300"
                  }`}
                >
                  {cat === "ALL" ? "전체 룰" : cat}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={ruleQuery}
              onChange={(e) => setRuleQuery(e.target.value)}
              placeholder="룰 검색 (예: 오프사이드, 아이싱, 트리핑)"
              className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e] sm:w-64"
            />
          </div>

          {/* Rules Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {filteredRules.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-[#131d28]">
                검색어와 일치하는 하키 룰이 없습니다.
              </div>
            ) : (
              filteredRules.map((rule) => (
                <article
                  key={rule.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28]"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-400">
                        {rule.category}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${BADGE_STYLES[rule.badgeTone]}`}
                      >
                        {rule.badge}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-extrabold text-primary">
                      {rule.title}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-400">
                      {rule.englishTitle}
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {rule.summary}
                    </p>
                  </div>

                  <div className="mt-4 rounded-xl bg-surface/80 p-3 text-[11px] leading-relaxed text-slate-600 dark:bg-[#0d151e] dark:text-slate-300">
                    <strong className="text-primary">실전 예시: </strong>
                    {rule.example}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Rink Zones Diagram + Hockey Terms */}
      {activeTab === "RINK" && (
        <div className="space-y-6">
          {/* Clean SVG Ice Rink Zone Diagram */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
            <h2 className="text-base font-extrabold text-primary">
              아이스하키 링크 구역 한눈에 보기
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              블루라인을 기준으로 수비 존(D-Zone), 뉴트럴 존, 공격 존(O-Zone)으로 나뉩니다.
            </p>

            <div className="mt-4 overflow-x-auto">
              <svg
                viewBox="0 0 760 320"
                className="mx-auto w-full max-w-3xl"
                role="img"
                aria-label="아이스하키 링크 구역 도식"
              >
                {/* Ice Surface */}
                <rect
                  x="16"
                  y="16"
                  width="728"
                  height="288"
                  rx="64"
                  className="fill-sky-50 stroke-slate-300 dark:fill-[#0e1b29] dark:stroke-slate-700"
                  strokeWidth="3"
                />

                {/* Goal Lines (Red) */}
                <line
                  x1="78"
                  y1="26"
                  x2="78"
                  y2="294"
                  className="stroke-rose-500/80"
                  strokeWidth="2.5"
                />
                <line
                  x1="682"
                  y1="26"
                  x2="682"
                  y2="294"
                  className="stroke-rose-500/80"
                  strokeWidth="2.5"
                />

                {/* Blue Lines */}
                <line
                  x1="265"
                  y1="17"
                  x2="265"
                  y2="303"
                  className="stroke-blue-600/85 dark:stroke-sky-400/85"
                  strokeWidth="5"
                />
                <line
                  x1="495"
                  y1="17"
                  x2="495"
                  y2="303"
                  className="stroke-blue-600/85 dark:stroke-sky-400/85"
                  strokeWidth="5"
                />

                {/* Center Red Line */}
                <line
                  x1="380"
                  y1="17"
                  x2="380"
                  y2="303"
                  className="stroke-rose-500/80"
                  strokeWidth="4"
                  strokeDasharray="8 6"
                />

                {/* Center Faceoff Circle */}
                <circle
                  cx="380"
                  cy="160"
                  r="42"
                  className="fill-none stroke-blue-500/60 dark:stroke-sky-400/60"
                  strokeWidth="2"
                />
                <circle cx="380" cy="160" r="5" className="fill-blue-600 dark:fill-sky-400" />

                {/* 4 End-Zone Faceoff Circles */}
                {[
                  [165, 86],
                  [165, 234],
                  [595, 86],
                  [595, 234],
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="36"
                      className="fill-none stroke-rose-500/55"
                      strokeWidth="2"
                    />
                    <circle cx={cx} cy={cy} r="4" className="fill-rose-500" />
                  </g>
                ))}

                {/* Goal Creases */}
                <path
                  d="M 78 134 A 26 26 0 0 1 78 186 Z"
                  className="fill-sky-300/60 stroke-rose-500 dark:fill-sky-500/35"
                  strokeWidth="2"
                />
                <path
                  d="M 682 134 A 26 26 0 0 0 682 186 Z"
                  className="fill-sky-300/60 stroke-rose-500 dark:fill-sky-500/35"
                  strokeWidth="2"
                />

                {/* Zone Labels */}
                <text
                  x="170"
                  y="165"
                  textAnchor="middle"
                  className="fill-slate-600 text-[12px] font-bold dark:fill-slate-300"
                >
                  수비 존 (D-Zone)
                </text>
                <text
                  x="380"
                  y="44"
                  textAnchor="middle"
                  className="fill-slate-600 text-[12px] font-bold dark:fill-slate-300"
                >
                  뉴트럴 존
                </text>
                <text
                  x="590"
                  y="165"
                  textAnchor="middle"
                  className="fill-slate-600 text-[12px] font-bold dark:fill-slate-300"
                >
                  공격 존 (O-Zone)
                </text>
                <text
                  x="265"
                  y="296"
                  textAnchor="middle"
                  className="fill-blue-700 text-[10px] font-bold dark:fill-sky-300"
                >
                  블루라인
                </text>
                <text
                  x="380"
                  y="296"
                  textAnchor="middle"
                  className="fill-rose-600 text-[10px] font-bold dark:fill-rose-400"
                >
                  센터 레드라인
                </text>
                <text
                  x="495"
                  y="296"
                  textAnchor="middle"
                  className="fill-blue-700 text-[10px] font-bold dark:fill-sky-300"
                >
                  블루라인
                </text>
              </svg>
            </div>

            <div className="mt-4 grid gap-2.5 text-xs sm:grid-cols-3">
              <div className="rounded-xl bg-surface p-3 dark:bg-[#0d151e]">
                <p className="font-extrabold text-blue-600 dark:text-sky-400">
                  블루라인 (Blue Line)
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  오프사이드 판정 기준선. 퍽이 먼저 블루라인을 넘어야 공격수가 들어갈 수 있습니다.
                </p>
              </div>
              <div className="rounded-xl bg-surface p-3 dark:bg-[#0d151e]">
                <p className="font-extrabold text-rose-600 dark:text-rose-400">
                  센터 레드라인 (Red Line)
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  아이싱 판정 기준선. 이 선을 넘기기 전에 강하게 친 퍽이 골라인을 넘어가면 아이싱입니다.
                </p>
              </div>
              <div className="rounded-xl bg-surface p-3 dark:bg-[#0d151e]">
                <p className="font-extrabold text-sky-600 dark:text-sky-300">
                  골 크리즈 (Goal Crease)
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  골대 앞 파란 반원 영역. 골리의 안전 구역으로 공격수가 들어가 골리를 방해하면 안 됩니다.
                </p>
              </div>
            </div>
          </section>

          {/* Hockey Glossary */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-extrabold text-primary">
                  훈련 · 경기 필수 하키 용어
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  코치 피드백이나 팀 훈련에서 자주 듣는 핵심 용어를 정리했습니다.
                </p>
              </div>
              <input
                type="search"
                value={termQuery}
                onChange={(e) => setTermQuery(e.target.value)}
                placeholder="용어 검색 (예: 엣지, 슬롯, 브레이크아웃)"
                className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e] sm:w-64"
              />
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {filteredTerms.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-100 bg-surface/70 p-4 dark:border-slate-800 dark:bg-[#0e1721]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-primary">
                      {item.term}
                    </h3>
                    <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-[#131d28] dark:text-slate-400">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-400">
                    {item.english}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
