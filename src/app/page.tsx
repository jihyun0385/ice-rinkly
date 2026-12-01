"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHockey } from "@/components/providers/hockey-store";
import { useTheme } from "@/components/providers/theme-provider";
import {
  CalendarIcon,
  ClipboardIcon,
  ShieldIcon,
  StatsIcon,
  TeamsIcon,
  TrophyIcon,
} from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { TeamRole } from "@/types/hockey";

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isHydrated, startDemo, logout } = useHockey();
  const { theme } = useTheme();
  const heroLogoSrc =
    theme === "dark"
      ? "/images/logo-dark-animated.gif"
      : "/images/logo-light-animated.gif";

  const handleStartDemo = (role: TeamRole = "MEMBER") => {
    startDemo(role);
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-foreground dark:bg-[#0b1219]">
      {/* Top Navbar — Adaptive Light/Dark Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-[#101820]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <Image
              src="/images/logo-icon.png"
              alt="RINKLY Symbol"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg object-contain transition-transform duration-200 group-hover:scale-105"
              priority
            />
            <Image
              src="/images/rinkly-wordmark-dark.png"
              alt="RINKLY"
              width={110}
              height={23}
              className="h-[22px] w-auto object-contain dark:hidden"
              priority
            />
            <Image
              src="/images/rinkly-wordmark-white.png"
              alt="RINKLY"
              width={110}
              height={23}
              className="hidden h-[22px] w-auto object-contain dark:block"
              priority
            />
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle showLabel />
            {isHydrated && isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="rounded-lg bg-accent px-4 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2] sm:text-sm"
                >
                  마이페이지
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-surface dark:border-white/20 dark:text-white dark:hover:bg-white/10 sm:text-sm"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth?mode=login"
                  className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-surface dark:border-white/20 dark:text-white dark:hover:bg-white/10 sm:text-sm"
                >
                  로그인
                </Link>
                <Link
                  href="/auth?mode=signup"
                  className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2] sm:text-sm"
                >
                  회원가입
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Adaptive Ice Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-surface via-white to-white text-primary dark:border-white/10 dark:from-[#101820] dark:via-[#101820] dark:to-[#0d1620] dark:text-white">
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-secondary/30 blur-3xl dark:bg-secondary/20" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-500/15" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold text-accent dark:border-secondary/30 dark:bg-secondary/10 dark:text-secondary">
              <span>ONE ACCOUNT · MULTIPLE TEAMS · ALL YOUR RECORDS</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-primary dark:text-white sm:text-5xl">
              아이스하키의 모든 순간,
              <br />
              <span className="text-accent dark:text-secondary">
                이제 하나의 플랫폼에서!
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base lg:mx-0">
              공식 팀의 훈련·출석부터 외부 팀과 게스트 경기 일정, 그리고
              경기별 나의{" "}
              <strong className="text-primary dark:text-white">
                골(G) · 어시스트(A)
              </strong>
              와 코치 피드백까지 하나의 계정으로 깔끔하게 관리하세요.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
              {isHydrated && isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:shadow-secondary/20 dark:hover:bg-[#a3cae2]"
                >
                  <span>마이페이지로 이동</span>
                  <span>→</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth?mode=signup"
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:shadow-secondary/20 dark:hover:bg-[#a3cae2]"
                  >
                    <span>회원가입</span>
                  </Link>
                  <Link
                    href="/auth?mode=login"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-primary transition hover:bg-surface dark:border-white/25 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                  >
                    <span>로그인</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleStartDemo("MEMBER")}
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3.5 text-sm font-semibold text-accent transition hover:bg-blue-50 dark:text-secondary dark:hover:bg-white/5"
                  >
                    <span>체험하기 →</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Pixel-Art Duo Brand Visual Card */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-white/15 dark:bg-[#101820] dark:shadow-2xl">
              <div className="mx-auto flex aspect-[3/2] w-full items-center justify-center overflow-hidden rounded-2xl">
                <Image
                  src={heroLogoSrc}
                  alt="RINKLY Pixel Duo Animated Logo"
                  width={480}
                  height={320}
                  unoptimized
                  className="h-full w-full object-contain"
                  priority
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-slate-200/70 bg-surface px-3 py-2.5 dark:border-white/10 dark:bg-white/5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    통합 관리
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-primary dark:text-white">
                    다중 팀
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/70 bg-surface px-3 py-2.5 dark:border-white/10 dark:bg-white/5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    경기 기록
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-accent dark:text-secondary">
                    골 · 어시
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/70 bg-surface px-3 py-2.5 dark:border-white/10 dark:bg-white/5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    출석 구분
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-primary dark:text-white">
                    공식 · 외부
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Intro / Core Features Section (Informational Only) */}
      <section
        id="features"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            SERVICE OVERVIEW
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">
            팀 운영자와 플레이어 모두를 위한 설계
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 sm:text-base md:whitespace-nowrap">
            공식 팀 데이터와 외부 팀·개인 기록을 섞지 않고 분리 관리하면서도,
            나의 모든 하키 활동을 한눈에 조회합니다.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-accent dark:bg-blue-500/15">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-primary">
              다중 팀 통합 스케줄
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              공식 팀 고정 훈련과 개인·게스트 일정을 한 캘린더에서 관리하고,
              참가 신청과 출석 여부를 바로 체크합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <TrophyIcon className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-primary">
              경기 결과 & 골·어시 기록
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              친선전·리그전·게스트 경기 스코어와 본인의 골(G)·어시스트(A)
              기록을 간편하게 남기고 시즌별로 집계합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <TeamsIcon className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-primary">
              공식 · 외부 팀 분리 관리
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              소속 공식 팀의 출석률과 외부 팀 운동 횟수를 정확히 구분하고,
              활동 기간과 메인 팀을 자유롭게 관리합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <ClipboardIcon className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-primary">
              코치 피드백 & 팀 운영
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              코치가 멤버별 훈련 피드백과 다음 추천 드릴을 남기고, 팀 관리자는
              일정·출석·공식 경기 기록을 검수합니다.
            </p>
          </div>
        </div>

        {/* Try Demo Section */}
        <div
          id="demo"
          className="mt-12 rounded-3xl border border-slate-200/80 bg-surface p-6 sm:p-8 dark:border-slate-800 dark:bg-[#131d28]"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-accent dark:bg-secondary/15 dark:text-secondary">
                <StatsIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-base font-extrabold text-primary">
                  회원가입 전에 먼저 체험해 보세요
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  샘플 계정으로 로그인되어 스케줄, 골·어시스트 기록, 출석 레벨업,
                  코치 피드백까지 모든 기능을 직접 눌러볼 수 있습니다.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleStartDemo("MEMBER")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#101820] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
              >
                <span>🏒 멤버 체험하기</span>
              </button>
              <button
                type="button"
                onClick={() => handleStartDemo("COACH")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-primary transition hover:border-secondary hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d151e] dark:hover:bg-slate-800"
              >
                <span>📋 코치 체험하기</span>
              </button>
              <button
                type="button"
                onClick={() => handleStartDemo("TEAM_ADMIN")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-primary transition hover:border-secondary hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d151e] dark:hover:bg-slate-800"
              >
                <ShieldIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>관리자 체험하기</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-surface py-6 dark:border-slate-800 dark:bg-[#101820]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-brand font-extrabold tracking-wide text-primary">
            RINKLY · YOUR HOCKEY, YOUR RECORD.
          </p>
          <p>로그인 후 모든 팀 스케줄과 기록 메뉴를 이용할 수 있습니다.</p>
        </div>
      </footer>
    </div>
  );
}
