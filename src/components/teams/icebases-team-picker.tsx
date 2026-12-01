"use client";

import React, { useEffect, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { TeamAvatar } from "@/components/ui/team-avatar";
import type { IceBasesTeam } from "@/app/api/icebases/teams/route";

interface IceBasesTeamPickerModalProps {
  open: boolean;
  onClose: () => void;
}

const IMPORT_COLORS = ["#0EA5E9", "#2563EB", "#14B8A6", "#6366F1", "#F59E0B"];

export function IceBasesTeamPickerModal({
  open,
  onClose,
}: IceBasesTeamPickerModalProps) {
  const { teams, addPersonalTeam } = useHockey();
  const [query, setQuery] = useState("");
  const [ageFilter, setAgeFilter] = useState<string>("성인부");
  const [onlyWithLogo, setOnlyWithLogo] = useState(false);
  const [results, setResults] = useState<IceBasesTeam[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (ageFilter !== "ALL") params.set("age", ageFilter);
        if (onlyWithLogo) params.set("logo", "1");

        const res = await fetch(`/api/icebases/teams?${params.toString()}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          source: "live" | "snapshot";
          total: number;
          filteredCount: number;
          teams: IceBasesTeam[];
        };
        if (!cancelled) {
          setResults(data.teams);
          setTotalCount(data.total);
          setFilteredCount(data.filteredCount);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, ageFilter, onlyWithLogo]);

  if (!open) return null;

  const isAlreadyAdded = (ibTeam: IceBasesTeam) =>
    teams.some(
      (t) =>
        t.sourceSlug === ibTeam.slug ||
        t.name.toLowerCase() === ibTeam.nameKo.toLowerCase()
    );

  const handleImport = (ibTeam: IceBasesTeam, idx: number) => {
    if (isAlreadyAdded(ibTeam)) return;
    const regionLabel =
      ibTeam.region || ibTeam.practiceRegions.join(" · ") || "링크장 미표기";

    addPersonalTeam({
      name: ibTeam.nameKo,
      englishName: ibTeam.nameEn || undefined,
      homeRink: regionLabel,
      description: "",
      color: IMPORT_COLORS[idx % IMPORT_COLORS.length],
      logoUrl: ibTeam.logoUrl ?? undefined,
      sourceSlug: ibTeam.slug,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="IceBases 팀 가져오기"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#131d28]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-primary">
                전국 등록 팀 검색
              </h2>
              <span className="rounded-full bg-secondary/20 px-2 py-0.5 text-[10px] font-bold text-[#235474] dark:text-secondary">
                등록 팀 {totalCount}개
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              전국 아이스하키 팀 명칭과 로고를 검색해 내 팀 목록에 바로 추가할 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-400 hover:bg-surface dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        {/* Search & Filters */}
        <div className="space-y-3 border-b border-slate-100 bg-surface/60 px-5 py-3.5 dark:border-slate-800 dark:bg-[#0d151e]">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="팀명(한글/영문) 또는 지역 검색... 예: 레인저스, 걸크러쉬, 서울, 과천, 부산"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#131d28]"
            autoFocus
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "성인부", "대학부", "고등부", "중등부", "초등고학년"].map(
                (age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setAgeFilter(age)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      ageFilter === age
                        ? "bg-[#101820] text-white dark:bg-secondary dark:text-[#101820]"
                        : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-[#131d28] dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {age === "ALL" ? "전체 연령" : age}
                  </button>
                )
              )}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={onlyWithLogo}
                onChange={(e) => setOnlyWithLogo(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-accent"
              />
              <span>로고 있는 팀만</span>
            </label>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="py-12 text-center text-sm text-slate-400">
              팀 목록을 불러오는 중...
            </p>
          ) : results.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              검색 조건에 맞는 팀이 없습니다. 다른 키워드로 검색해 보세요.
            </p>
          ) : (
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold text-slate-400">
                검색 결과 {filteredCount}팀 (상위 {results.length}팀 표시)
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {results.map((ibTeam, idx) => {
                  const added = isAlreadyAdded(ibTeam);
                  const regionText =
                    ibTeam.region ||
                    ibTeam.practiceRegions.join(" · ") ||
                    "지역 미표기";
                  return (
                    <div
                      key={ibTeam.slug}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 transition hover:border-secondary dark:border-slate-800 dark:bg-[#0e1721]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <TeamAvatar
                          name={ibTeam.nameKo}
                          logoUrl={ibTeam.logoUrl}
                          color={IMPORT_COLORS[idx % IMPORT_COLORS.length]}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-primary">
                            {ibTeam.nameKo}
                          </p>
                          {ibTeam.nameEn &&
                            ibTeam.nameEn.toLowerCase() !==
                              ibTeam.nameKo.toLowerCase() && (
                              <p className="truncate text-[11px] text-slate-400">
                                {ibTeam.nameEn}
                              </p>
                            )}
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {regionText}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={added}
                        onClick={() => handleImport(ibTeam, idx)}
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          added
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : "bg-[#101820] text-white hover:bg-slate-800 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
                        }`}
                      >
                        {added ? "추가됨 ✓" : "+ 추가"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>원하는 팀이 없다면 &apos;직접 팀 추가&apos;로 등록할 수 있습니다.</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-surface px-4 py-1.5 font-bold text-primary hover:bg-slate-200/70 dark:bg-[#1b2735] dark:hover:bg-slate-700"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
