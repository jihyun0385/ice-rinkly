import { NextRequest, NextResponse } from "next/server";
import fallbackTeams from "@/data/icebases-teams.json";

export interface IceBasesTeam {
  slug: string;
  nameKo: string;
  nameEn: string;
  logoUrl: string | null;
  region: string;
  practiceRegions: string[];
  ageGroup: string[];
  teamType: string;
}

const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour
let cachedTeams: IceBasesTeam[] | null = null;
let cachedAt = 0;
let cachedSource: "live" | "snapshot" = "snapshot";

function parseIceBasesHtml(html: string): IceBasesTeam[] | null {
  const marker = '\\"initial\\":[{\\"slug\\":';
  const idx = html.indexOf(marker);
  if (idx === -1) return null;

  const rawSlice = html.slice(idx, idx + 280000);
  const unescaped = rawSlice.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  const arrStart = unescaped.indexOf("[");
  if (arrStart === -1) return null;

  let depth = 0;
  let inStr = false;
  let esc = false;
  let endIdx = -1;

  for (let i = arrStart; i < unescaped.length; i++) {
    const ch = unescaped[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (!inStr) {
      if (ch === "[") depth++;
      else if (ch === "]") {
        depth--;
        if (depth === 0) {
          endIdx = i + 1;
          break;
        }
      }
    }
  }

  if (endIdx === -1) return null;

  try {
    const parsed = JSON.parse(unescaped.slice(arrStart, endIdx)) as Array<
      Record<string, unknown>
    >;
    return parsed.map((t) => ({
      slug: String(t.slug ?? ""),
      nameKo: String(t.nameKo ?? t.nameEn ?? ""),
      nameEn: String(t.nameEn ?? ""),
      logoUrl: typeof t.logoUrl === "string" && t.logoUrl ? t.logoUrl : null,
      region: typeof t.region === "string" ? t.region : "",
      practiceRegions: Array.isArray(t.practiceRegions)
        ? t.practiceRegions.map(String)
        : [],
      ageGroup: Array.isArray(t.ageGroup) ? t.ageGroup.map(String) : [],
      teamType: typeof t.teamType === "string" ? t.teamType : "클럽",
    }));
  } catch {
    return null;
  }
}

async function getIceBasesTeams(): Promise<{
  teams: IceBasesTeam[];
  source: "live" | "snapshot";
}> {
  if (cachedTeams && Date.now() - cachedAt < CACHE_TTL_MS) {
    return { teams: cachedTeams, source: cachedSource };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch("https://icebases.com/teams", {
      signal: controller.signal,
      headers: {
        "User-Agent": "ICE-RINKLY/1.0",
      },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.ok) {
      const html = await res.text();
      const live = parseIceBasesHtml(html);
      if (live && live.length > 0) {
        cachedTeams = live;
        cachedAt = Date.now();
        cachedSource = "live";
        return { teams: live, source: "live" };
      }
    }
  } catch {
    // Gracefully fall back to bundled snapshot
  }

  const snapshot = fallbackTeams as IceBasesTeam[];
  cachedTeams = snapshot;
  cachedAt = Date.now();
  cachedSource = "snapshot";
  return { teams: snapshot, source: "snapshot" };
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const age = (searchParams.get("age") ?? "").trim();
  const onlyWithLogo = searchParams.get("logo") === "1";

  const { teams, source } = await getIceBasesTeams();

  const filtered = teams.filter((team) => {
    if (onlyWithLogo && !team.logoUrl) return false;
    if (age && age !== "ALL" && !team.ageGroup.includes(age)) return false;
    if (q) {
      const hay = [
        team.nameKo,
        team.nameEn,
        team.region,
        team.teamType,
        ...team.practiceRegions,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  return NextResponse.json({
    source,
    total: teams.length,
    filteredCount: filtered.length,
    teams: filtered.slice(0, 60),
  });
}
