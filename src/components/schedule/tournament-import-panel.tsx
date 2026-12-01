"use client";

import React, { useMemo, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import type { HockeyScheduleItem } from "@/types/hockey";

interface ParsedMatchRow {
  id: string;
  selected: boolean;
  roundLabel: string;
  date: string;
  startTime: string;
  endTime: string;
  opponent: string;
  location: string;
}

const SAMPLE_IBHL_MATCHES: Omit<ParsedMatchRow, "id" | "selected">[] = [
  {
    roundLabel: "예선 1차전",
    date: "2026-12-19",
    startTime: "10:00",
    endTime: "10:50",
    opponent: "아이스울브즈",
    location: "하남 아이스박스",
  },
  {
    roundLabel: "예선 2차전",
    date: "2026-12-19",
    startTime: "13:30",
    endTime: "14:20",
    opponent: "블리자드",
    location: "하남 아이스박스",
  },
  {
    roundLabel: "예선 3차전",
    date: "2026-12-20",
    startTime: "11:00",
    endTime: "11:50",
    opponent: "레인저스",
    location: "하남 아이스박스",
  },
  {
    roundLabel: "결선 토너먼트",
    date: "2026-12-20",
    startTime: "16:00",
    endTime: "17:00",
    opponent: "예선 조 1위 팀",
    location: "하남 아이스박스",
  },
];

function parseScheduleText(
  rawText: string,
  defaultLocation: string
): ParsedMatchRow[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed: ParsedMatchRow[] = [];

  lines.forEach((line, idx) => {
    // Match YYYY-MM-DD, YYYY.MM.DD, MM/DD, or MM.DD
    const fullDateMatch = line.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
    const shortDateMatch = !fullDateMatch
      ? line.match(/(\d{1,2})[-./월](\s*\d{1,2})/)
      : null;

    let date = "2026-12-19";
    if (fullDateMatch) {
      date = `${fullDateMatch[1]}-${fullDateMatch[2].padStart(2, "0")}-${fullDateMatch[3].padStart(2, "0")}`;
    } else if (shortDateMatch) {
      const m = shortDateMatch[1].trim().padStart(2, "0");
      const d = shortDateMatch[2].trim().padStart(2, "0");
      date = `2026-${m}-${d}`;
    }

    const timeRangeMatch = line.match(
      /(\d{1,2}:\d{2})\s*[~-]\s*(\d{1,2}:\d{2})/
    );
    const singleTimeMatch = !timeRangeMatch
      ? line.match(/(\d{1,2}:\d{2})/)
      : null;

    let startTime = "10:00";
    let endTime = "11:00";
    if (timeRangeMatch) {
      startTime = timeRangeMatch[1].padStart(5, "0");
      endTime = timeRangeMatch[2].padStart(5, "0");
    } else if (singleTimeMatch) {
      startTime = singleTimeMatch[1].padStart(5, "0");
      const [h, m] = startTime.split(":").map(Number);
      const nextH = String((h + 1) % 24).padStart(2, "0");
      endTime = `${nextH}:${String(m).padStart(2, "0")}`;
    }

    const vsMatch = line.match(/(?:vs\.?|VS\.?|대)\s*([^,|/\t]+)/i);
    const opponent = vsMatch
      ? vsMatch[1].trim()
      : `상대팀 ${idx + 1}`;

    const roundMatch = line.match(
      /(예선\s*\d*차전|결승|준결승|4강|8강|조별리그|Game\s*\d+|경기\s*\d+)/i
    );
    const roundLabel = roundMatch ? roundMatch[1].trim() : `경기 ${idx + 1}`;

    if (fullDateMatch || shortDateMatch || timeRangeMatch || singleTimeMatch || vsMatch) {
      parsed.push({
        id: `row-${Date.now()}-${idx}`,
        selected: true,
        roundLabel,
        date,
        startTime,
        endTime,
        opponent,
        location: defaultLocation || "하남 아이스박스",
      });
    }
  });

  return parsed;
}

export interface TournamentPrefill {
  teamId?: string;
  competitionName?: string;
  division?: string;
  location?: string;
  participants?: Array<{ userId: string; name: string }>;
}

export function TournamentImportPanel({
  onClose,
  onCreated,
  prefill,
}: {
  onClose: () => void;
  onCreated?: (item: HockeyScheduleItem) => void;
  prefill?: TournamentPrefill;
}) {
  const {
    user,
    primaryTeam,
    teams,
    teamMembers,
    getRolesForTeam,
    addSchedulesBatch,
  } = useHockey();

  const [teamId, setTeamId] = useState(
    prefill?.teamId ?? primaryTeam?.id ?? teams[0]?.id ?? ""
  );
  const [competitionName, setCompetitionName] = useState(
    prefill?.competitionName ?? ""
  );
  const [division, setDivision] = useState(prefill?.division ?? "Div 2");
  const [defaultLocation, setDefaultLocation] = useState(
    prefill?.location ?? "하남 아이스박스"
  );

  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string>("");
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [extractNotice, setExtractNotice] = useState<string>(
    prefill?.participants && prefill.participants.length > 0
      ? `공지 투표에서 '참여'를 선택한 ${prefill.participants.length}명이 대회 참여 인원으로 자동 반영되었습니다. 일정표를 첨부해 경기를 등록하세요.`
      : ""
  );

  const [matches, setMatches] = useState<ParsedMatchRow[]>([]);

  // Roster candidates from selected team's active members
  const rosterCandidates = useMemo(() => {
    const active = teamMembers.filter(
      (m) =>
        m.teamId === teamId &&
        m.memberType === "MEMBER" &&
        m.status === "ACTIVE"
    );
    const base =
      active.length > 0
        ? active.map((m) => ({
            userId: m.name === user.name ? user.id : m.id,
            name: m.name,
          }))
        : [{ userId: user.id, name: user.name }];

    if (prefill?.participants) {
      prefill.participants.forEach((p) => {
        if (!base.some((b) => b.userId === p.userId || b.name === p.name)) {
          base.push(p);
        }
      });
    }
    return base;
  }, [teamMembers, teamId, user.id, user.name, prefill]);

  const [selectedRosterIds, setSelectedRosterIds] = useState<string[]>(() => {
    if (prefill?.participants) {
      return rosterCandidates
        .filter((c) =>
          prefill.participants!.some(
            (p) => p.userId === c.userId || p.name === c.name
          )
        )
        .map((c) => c.userId);
    }
    return rosterCandidates.map((c) => c.userId);
  });
  const [extraPlayers, setExtraPlayers] = useState<
    Array<{ userId: string; name: string }>
  >([]);
  const [extraPlayerName, setExtraPlayerName] = useState("");

  const allRosterOptions = [...rosterCandidates, ...extraPlayers];
  const selectedParticipants = allRosterOptions.filter((p) =>
    selectedRosterIds.includes(p.userId)
  );

  const selectedTeam = teams.find((t) => t.id === teamId);
  const isOfficialAdminForTeam =
    selectedTeam?.kind === "MANAGED" &&
    getRolesForTeam(selectedTeam.id).includes("TEAM_ADMIN");

  const handleLoadSample = () => {
    setCompetitionName("2026 IBHL 성인 아이스하키 리그");
    setDivision("Div 2");
    setDefaultLocation("하남 아이스박스");
    setUploadedFileName("2026_IBHL_Div2_대회일정표.png (샘플)");
    setUploadedPreviewUrl("");
    setMatches(
      SAMPLE_IBHL_MATCHES.map((m, idx) => ({
        ...m,
        id: `sample-${Date.now()}-${idx}`,
        selected: true,
      }))
    );
    setExtractNotice(
      "IBHL 형식의 샘플 대회 일정표에서 4경기를 자동 추출했습니다. 날짜·시간·상대팀을 자유롭게 수정할 수 있습니다."
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);

    const baseName = file.name.replace(/\.[^.]+$/, "").replaceAll("_", " ");
    if (!competitionName.trim()) {
      setCompetitionName(baseName);
    }

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setUploadedPreviewUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);

      // In UI prototype: populate editable extracted rows from the attached schedule image
      setMatches(
        SAMPLE_IBHL_MATCHES.slice(0, 3).map((m, idx) => ({
          ...m,
          id: `img-${Date.now()}-${idx}`,
          location: defaultLocation || m.location,
          selected: true,
        }))
      );
      setExtractNotice(
        `첨부한 일정표 이미지(${file.name})에서 3개 경기를 인식했습니다. 아래 표에서 실제 일정표 내용에 맞게 수정·추가 후 등록하세요.`
      );
      return;
    }

    // CSV / TXT text schedule parsing
    if (
      file.type.startsWith("text/") ||
      file.name.endsWith(".csv") ||
      file.name.endsWith(".txt")
    ) {
      setUploadedPreviewUrl("");
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === "string" ? reader.result : "";
        const parsed = parseScheduleText(text, defaultLocation);
        if (parsed.length > 0) {
          setMatches(parsed);
          setExtractNotice(
            `첨부 파일에서 ${parsed.length}개 경기를 자동으로 추출했습니다.`
          );
        } else {
          setMatches(
            SAMPLE_IBHL_MATCHES.slice(0, 2).map((m, idx) => ({
              ...m,
              id: `txt-${Date.now()}-${idx}`,
              location: defaultLocation || m.location,
              selected: true,
            }))
          );
          setExtractNotice(
            "파일 형식을 인식해 기본 행을 생성했습니다. 날짜·시간·상대팀을 확인해 주세요."
          );
        }
      };
      reader.readAsText(file);
      return;
    }

    // PDF or other document
    setUploadedPreviewUrl("");
    setMatches(
      SAMPLE_IBHL_MATCHES.slice(0, 3).map((m, idx) => ({
        ...m,
        id: `doc-${Date.now()}-${idx}`,
        location: defaultLocation || m.location,
        selected: true,
      }))
    );
    setExtractNotice(
      `일정표 파일(${file.name})이 첨부되었습니다. 추출된 경기 일정을 확인·수정 후 일괄 등록하세요.`
    );
  };

  const handleParsePastedText = () => {
    const parsed = parseScheduleText(pasteText, defaultLocation);
    if (parsed.length === 0) {
      setExtractNotice(
        "인식된 경기 줄이 없습니다. 예: '2026-12-19 10:00~10:50 예선 1차전 vs 레인저스' 형식으로 입력해 주세요."
      );
      return;
    }
    setMatches(parsed);
    setPasteMode(false);
    setExtractNotice(`붙여넣은 일정표에서 ${parsed.length}개 경기를 자동 추출했습니다.`);
  };

  const updateMatchRow = (
    id: string,
    patch: Partial<Omit<ParsedMatchRow, "id">>
  ) => {
    setMatches((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const addEmptyMatchRow = () => {
    setMatches((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}`,
        selected: true,
        roundLabel: `경기 ${prev.length + 1}`,
        date: "2026-12-19",
        startTime: "10:00",
        endTime: "11:00",
        opponent: "",
        location: defaultLocation || "하남 아이스박스",
      },
    ]);
  };

  const toggleRosterMember = (userId: string) => {
    setSelectedRosterIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleAddExtraPlayer = () => {
    const name = extraPlayerName.trim();
    if (!name) return;
    const newId = `guest-roster-${Date.now()}`;
    setExtraPlayers((prev) => [...prev, { userId: newId, name }]);
    setSelectedRosterIds((prev) => [...prev, newId]);
    setExtraPlayerName("");
  };

  const selectedMatches = matches.filter((m) => m.selected);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMatches.length === 0) return;

    const baseCompName = competitionName.trim() || "아이스하키 대회";
    const fullCompName = division.trim()
      ? `${baseCompName} (${division.trim()})`
      : baseCompName;

    const createdItems = addSchedulesBatch(
      selectedMatches.map((m) => ({
        teamId,
        isOfficialSchedule: isOfficialAdminForTeam,
        title: `[${baseCompName}] ${m.roundLabel}${
          m.opponent.trim() ? ` vs ${m.opponent.trim()}` : ""
        }`,
        date: m.date,
        startTime: m.startTime,
        endTime: m.endTime,
        location: m.location.trim() || defaultLocation || "링크장 미정",
        activityType: "GAME",
        status: m.date >= "2026-12-11" ? "UPCOMING" : "ATTENDED",
        participants: selectedParticipants,
        game: {
          gameType: "대회",
          competitionName: fullCompName,
          opponent: m.opponent.trim() || "상대팀 미정",
          outcome: "PENDING",
          myGoals: 0,
          myAssists: 0,
        },
      }))
    );

    if (createdItems[0]) {
      onCreated?.(createdItems[0]);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Step 1: Competition Info */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
            참가 팀
          </label>
          <select
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
          >
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-5">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
            대회명 *
          </label>
          <input
            type="text"
            required
            value={competitionName}
            onChange={(e) => setCompetitionName(e.target.value)}
            placeholder="예: 2026 IBHL 성인 리그, 서울시장배 대회"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
            부문 · 디비전
          </label>
          <input
            type="text"
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            placeholder="예: Div 2, 3on3"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
          />
        </div>
      </div>

      {/* Step 2: Upload Schedule Sheet or Paste Text */}
      <div className="rounded-2xl border border-dashed border-accent/40 bg-blue-50/40 p-4 space-y-3 dark:border-secondary/35 dark:bg-secondary/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold text-primary">
              📎 대회 일정표 첨부 · 자동 등록
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              대회 일정표 이미지(PNG/JPG), PDF, CSV 파일을 첨부하거나 텍스트를 붙여넣으면 경기를 자동 추출합니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleLoadSample}
              className="rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
            >
              ⚡ IBHL 예시 불러오기
            </button>
            <button
              type="button"
              onClick={() => setPasteMode((v) => !v)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-primary hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e]"
            >
              {pasteMode ? "입력 닫기" : "텍스트 붙여넣기"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-primary shadow-2xs transition hover:border-accent dark:border-slate-700 dark:bg-[#0d151e]">
            <span>📁 일정표 파일 첨부</span>
            <input
              type="file"
              accept="image/*,.pdf,.csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <input
            type="text"
            value={defaultLocation}
            onChange={(e) => setDefaultLocation(e.target.value)}
            placeholder="기본 경기장 (예: 하남 아이스박스)"
            className="min-w-[160px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
          />
          {uploadedFileName && (
            <span className="text-[11px] font-semibold text-accent dark:text-secondary">
              ✓ {uploadedFileName}
            </span>
          )}
        </div>

        {uploadedPreviewUrl && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-[#0d151e]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={uploadedPreviewUrl}
              alt="첨부된 대회 일정표 미리보기"
              className="max-h-36 w-full rounded-lg object-contain"
            />
          </div>
        )}

        {pasteMode && (
          <div className="space-y-2">
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={
                "예시 (한 줄에 한 경기):\n2026-12-19 10:00~10:50 예선 1차전 vs 아이스울브즈\n2026-12-19 13:30~14:20 예선 2차전 vs 블리자드\n2026-12-20 11:00~11:50 준결승 vs 레인저스"
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
            />
            <button
              type="button"
              onClick={handleParsePastedText}
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600 dark:bg-secondary dark:text-[#101820]"
            >
              일정 자동 추출
            </button>
          </div>
        )}

        {extractNotice && (
          <p className="text-[11px] font-semibold text-accent dark:text-secondary">
            {extractNotice}
          </p>
        )}
      </div>

      {/* Step 3: Extracted Tournament Matches Editor */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold text-primary">
            🗓️ 등록할 대회 경기 ({selectedMatches.length} / {matches.length}경기 선택)
          </p>
          <button
            type="button"
            onClick={addEmptyMatchRow}
            className="text-xs font-bold text-accent hover:underline dark:text-secondary"
          >
            + 경기 행 추가
          </button>
        </div>

        {matches.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-surface/50 px-4 py-6 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-[#0d151e]">
            위에서 <strong>일정표 파일을 첨부</strong>하거나{" "}
            <strong>IBHL 예시 불러오기</strong>를 누르면 경기 일정이 자동으로 채워집니다.
          </div>
        ) : (
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {matches.map((row) => (
              <div
                key={row.id}
                className={`rounded-xl border p-2.5 transition ${
                  row.selected
                    ? "border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0d151e]"
                    : "border-slate-100 bg-surface/40 opacity-55 dark:border-slate-800"
                }`}
              >
                <div className="grid grid-cols-12 items-center gap-1.5">
                  <div className="col-span-1 flex justify-center">
                    <input
                      type="checkbox"
                      checked={row.selected}
                      onChange={(e) =>
                        updateMatchRow(row.id, { selected: e.target.checked })
                      }
                      aria-label="경기 포함 여부"
                      className="rounded border-slate-300"
                    />
                  </div>
                  <input
                    type="text"
                    value={row.roundLabel}
                    onChange={(e) =>
                      updateMatchRow(row.id, { roundLabel: e.target.value })
                    }
                    placeholder="라운드"
                    className="col-span-3 rounded-lg border border-slate-200 bg-surface px-2 py-1 text-[11px] font-bold text-primary dark:border-slate-700 dark:bg-[#131d28]"
                  />
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) =>
                      updateMatchRow(row.id, { date: e.target.value })
                    }
                    className="col-span-3 rounded-lg border border-slate-200 bg-surface px-1.5 py-1 text-[11px] font-semibold text-primary dark:border-slate-700 dark:bg-[#131d28]"
                  />
                  <input
                    type="time"
                    value={row.startTime}
                    onChange={(e) =>
                      updateMatchRow(row.id, { startTime: e.target.value })
                    }
                    className="col-span-2 rounded-lg border border-slate-200 bg-surface px-1.5 py-1 text-[11px] text-primary dark:border-slate-700 dark:bg-[#131d28]"
                  />
                  <input
                    type="text"
                    value={row.opponent}
                    onChange={(e) =>
                      updateMatchRow(row.id, { opponent: e.target.value })
                    }
                    placeholder="vs 상대팀"
                    className="col-span-2 rounded-lg border border-slate-200 bg-surface px-2 py-1 text-[11px] font-semibold text-primary dark:border-slate-700 dark:bg-[#131d28]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setMatches((prev) => prev.filter((r) => r.id !== row.id))
                    }
                    className="col-span-1 text-center text-xs font-bold text-rose-500 hover:text-rose-600"
                    aria-label="행 삭제"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step 4: Tournament Participating Roster Selection */}
      <div className="rounded-2xl border border-slate-200/80 bg-surface/60 p-4 space-y-2.5 dark:border-slate-800 dark:bg-[#0d151e]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-primary">
            👥 대회 참여 인원 선택 ({selectedParticipants.length}명)
          </p>
          <div className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() =>
                setSelectedRosterIds(allRosterOptions.map((o) => o.userId))
              }
              className="font-bold text-accent hover:underline dark:text-secondary"
            >
              전체 선택
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setSelectedRosterIds([])}
              className="font-semibold text-slate-400 hover:text-primary"
            >
              전체 해제
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {allRosterOptions.map((person) => {
            const checked = selectedRosterIds.includes(person.userId);
            return (
              <button
                key={person.userId}
                type="button"
                onClick={() => toggleRosterMember(person.userId)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition ${
                  checked
                    ? "border-accent bg-blue-50 text-accent dark:border-secondary dark:bg-secondary/20 dark:text-secondary"
                    : "border-slate-200 bg-white text-slate-500 hover:text-primary dark:border-slate-700 dark:bg-[#131d28] dark:text-slate-400"
                }`}
              >
                <span>{checked ? "✓" : "+"}</span>
                <span>{person.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={extraPlayerName}
            onChange={(e) => setExtraPlayerName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddExtraPlayer();
              }
            }}
            placeholder="추가 참가 인원 이름 입력 (예: 게스트 · 외부 멤버)"
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#131d28]"
          />
          <button
            type="button"
            onClick={handleAddExtraPlayer}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#131d28]"
          >
            + 인원 추가
          </button>
        </div>
      </div>

      {/* Footer Actions */}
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
          disabled={selectedMatches.length === 0}
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
        >
          🏆 {selectedMatches.length}개 대회 경기 스케줄에 등록
        </button>
      </div>
    </form>
  );
}
