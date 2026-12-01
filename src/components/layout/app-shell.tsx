"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useRef } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { useTheme } from "@/components/providers/theme-provider";
import {
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  ChevronRightIcon,
  ClipboardIcon,
  DashboardIcon,
  PlusIcon,
  ShieldIcon,
  StatsIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LevelUpToast } from "@/components/ui/level-up-toast";

const ROLE_LABELS = {
  MEMBER: "멤버",
  COACH: "코치",
  TEAM_ADMIN: "관리자",
} as const;

const CORE_NAV_ITEMS = [
  { href: "/notices", label: "공지사항", icon: BellIcon },
  { href: "/schedule", label: "스케줄", icon: CalendarIcon },
  { href: "/coach", label: "훈련 피드백", icon: ClipboardIcon },
  { href: "/stats", label: "기록 · 스탯", icon: StatsIcon },
  { href: "/guide", label: "하키 가이드", icon: BookOpenIcon },
];

const MOBILE_TABS = [
  { href: "/dashboard", label: "마이페이지", icon: DashboardIcon },
  { href: "/notices", label: "공지사항", icon: BellIcon },
  { href: "/schedule", label: "스케줄", icon: CalendarIcon },
  { href: "/coach", label: "피드백", icon: ClipboardIcon },
  { href: "/stats", label: "스탯", icon: StatsIcon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isAuthenticated,
    isDemoMode,
    isHydrated,
    startDemo,
    logout,
    user,
    teams,
    primaryTeam,
    hasAdminTeam,
    summary,
    levelProgress,
  } = useHockey();
  const { theme } = useTheme();
  const logoSrc =
    theme === "dark"
      ? "/images/logo-dark-animated.gif"
      : "/images/logo-light-animated.gif";

  const isLoggingOutRef = useRef(false);

  useEffect(() => {
    if (isHydrated && !isAuthenticated && !isLoggingOutRef.current) {
      const next = pathname ? `?mode=login&next=${encodeURIComponent(pathname)}` : "?mode=login";
      router.replace(`/auth${next}`);
    }
  }, [isHydrated, isAuthenticated, pathname, router]);

  const handleLogout = () => {
    isLoggingOutRef.current = true;
    logout();
    router.replace("/");
  };

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-foreground">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-300 border-t-accent dark:border-slate-700 dark:border-t-secondary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4 text-foreground">
        <div className="w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-[#131d28]">
          <p className="text-base font-extrabold text-primary">
            로그인이 필요한 메뉴입니다
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            로그인하거나 체험 모드로 RINKLY 메뉴를 이용해 보세요.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <Link
              href={`/auth?mode=login&next=${encodeURIComponent(pathname || "/dashboard")}`}
              className="w-full rounded-xl bg-[#101820] py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-secondary dark:text-[#101820]"
            >
              로그인 · 회원가입
            </Link>
            <button
              type="button"
              onClick={() => startDemo("MEMBER")}
              className="w-full rounded-xl border border-slate-200 bg-surface py-2.5 text-xs font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e]"
            >
              체험하기로 바로 둘러보기
            </button>
            <Link
              href="/"
              className="pt-1 text-xs font-semibold text-slate-400 hover:text-primary"
            >
              메인 페이지로 돌아가기
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isMyPageActive = pathname.startsWith("/dashboard");
  const isBillingActive = pathname.startsWith("/billing");
  const isAdminActive = pathname.startsWith("/admin");

  const officialTargetTotal = teams
    .filter((t) => t.kind === "MANAGED")
    .reduce((acc, t) => acc + (t.officialTargetSessions ?? 22), 0);
  const attendanceRate =
    officialTargetTotal > 0
      ? Math.min(
          100,
          Math.round((summary.managedAttendedTotal / officialTargetTotal) * 100)
        )
      : 0;

  return (
    <div className="min-h-screen bg-surface text-foreground flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#101820]">
        <div className="px-5 pt-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-1">
            {isDemoMode ? (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                체험 모드
              </span>
            ) : (
              <span />
            )}
            <ThemeToggle showLabel />
          </div>

          {/* Animated Brand Logo -> Home (/) */}
          <Link href="/" className="block group" title="홈으로 이동">
            <div className="mx-auto flex h-24 w-full items-center justify-center overflow-hidden rounded-xl">
              <Image
                src={logoSrc}
                alt="RINKLY"
                width={210}
                height={140}
                unoptimized
                className="h-24 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                priority
              />
            </div>
          </Link>

          {/* Profile Card -> MY HOCKEY Personal Page (/dashboard) */}
          <div
            className={`mt-4 rounded-2xl border p-3 transition ${
              isMyPageActive
                ? "border-accent/50 bg-blue-50/60 dark:border-secondary/50 dark:bg-secondary/15"
                : "border-transparent bg-surface hover:border-slate-200 dark:bg-[#16222e] dark:hover:border-slate-700"
            }`}
          >
            <Link href="/dashboard" className="block group">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#101820] text-sm font-bold text-white dark:bg-secondary dark:text-[#101820]">
                  {user.name.slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <p className="truncate text-sm font-bold text-primary">
                        {user.name}님
                      </p>
                      <span className="inline-flex shrink-0 items-center rounded-md bg-accent/15 px-1.5 py-0.5 text-[10px] font-extrabold text-accent dark:bg-secondary/20 dark:text-secondary">
                        Lv.{levelProgress.level}
                      </span>
                    </div>
                    <ChevronRightIcon className="w-3.5 h-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {levelProgress.tier.emoji} {levelProgress.tier.name} · 마이페이지
                  </p>
                </div>
              </div>

              <div className="mt-2.5">
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  <span>
                    출석 {levelProgress.currentLevelSessions} /{" "}
                    {levelProgress.nextLevelSessions}회
                  </span>
                  <span>다음 Lv까지 {levelProgress.remainingSessions}회</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${levelProgress.progressPercent}%`,
                      backgroundColor: levelProgress.tier.barColor,
                    }}
                  />
                </div>
              </div>
            </Link>

            {/* Compact Main Team & Role Strip */}
            <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-slate-200/70 pt-2 text-[10px] dark:border-slate-700/70">
              {primaryTeam ? (
                <Link
                  href="/dashboard?tab=teams"
                  className="truncate font-semibold text-slate-500 hover:text-primary dark:text-slate-400"
                  title="메인 팀 변경"
                >
                  ★ <span className="font-bold text-primary">{primaryTeam.name}</span>
                </Link>
              ) : (
                <span />
              )}
              <Link
                href="/auth"
                className="shrink-0 rounded-md bg-white px-1.5 py-0.5 font-bold text-slate-600 hover:text-accent dark:bg-[#0d151e] dark:text-slate-300"
                title="계정 및 가입 유형"
              >
                {ROLE_LABELS[user.activeRole]}
              </Link>
            </div>
          </div>
        </div>

        {/* Streamlined Core Navigation (4 items + optional Admin) */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {CORE_NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-secondary/25 text-primary dark:bg-secondary/20 dark:text-white"
                    : "text-slate-600 hover:bg-surface hover:text-primary dark:text-slate-400 dark:hover:bg-[#172330] dark:hover:text-white"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    isActive
                      ? "text-accent dark:text-secondary"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {hasAdminTeam && (
            <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800">
              <Link
                href="/admin"
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isAdminActive
                    ? "bg-secondary/25 text-primary dark:bg-secondary/20 dark:text-white"
                    : "text-slate-600 hover:bg-surface hover:text-primary dark:text-slate-400 dark:hover:bg-[#172330] dark:hover:text-white"
                }`}
              >
                <ShieldIcon
                  className={`w-5 h-5 ${
                    isAdminActive
                      ? "text-accent dark:text-secondary"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                />
                <span>팀 관리자</span>
              </Link>
            </div>
          )}
        </nav>

        {/* Bottom Summary + Quick CTA + Subtle Billing link */}
        <div className="border-t border-slate-100 p-4 space-y-3 dark:border-slate-800">
          <Link
            href="/stats"
            className="block rounded-xl border border-slate-200/80 bg-surface px-3.5 py-3 text-primary transition hover:border-secondary dark:border-secondary/25 dark:bg-[#162433] dark:text-white dark:hover:border-secondary/50"
          >
            <p className="text-[11px] font-bold text-accent dark:text-secondary">
              하키 누적 참석률
            </p>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-extrabold tracking-tight text-primary dark:text-white">
                {attendanceRate}%
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                총 {summary.totalActivities}회 출석
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/15">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300 dark:bg-secondary"
                style={{ width: `${attendanceRate}%` }}
              />
            </div>
          </Link>

          <Link
            href="/schedule?new=1"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
          >
            <PlusIcon className="w-4 h-4" />
            <span>일정 · 경기 등록</span>
          </Link>

          <div className="flex items-center justify-between px-1 pt-0.5 text-xs">
            <Link
              href="/billing"
              className={`inline-flex items-center gap-1.5 font-semibold transition ${
                isBillingActive
                  ? "text-accent dark:text-secondary"
                  : "text-slate-500 hover:text-primary dark:text-slate-400"
              }`}
            >
              <WalletIcon className="w-3.5 h-3.5" />
              <span>회비 · 납부</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="font-semibold text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
            >
              로그아웃
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 py-2.5 backdrop-blur dark:border-slate-800 dark:bg-[#101820]/95 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={logoSrc}
            alt="RINKLY"
            width={96}
            height={64}
            unoptimized
            className="h-10 w-auto object-contain"
            priority
          />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/guide"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            title="하키 가이드 (무장·룰)"
          >
            <BookOpenIcon className="w-4 h-4" />
          </Link>
          <Link
            href="/schedule?new=1"
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white dark:bg-secondary dark:text-[#101820]"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>등록</span>
          </Link>
          <Link
            href="/dashboard"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101820] text-xs font-bold text-white dark:bg-secondary dark:text-[#101820]"
            title="마이페이지"
          >
            {user.name.slice(0, 1)}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-rose-400"
          >
            로그아웃
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-10">
        {isDemoMode && (
          <div className="border-b border-amber-200/80 bg-amber-50/90 px-4 py-2 text-xs text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 sm:px-2 lg:px-4">
              <p className="truncate font-medium">
                <strong className="font-bold">체험 모드</strong>로 둘러보는 중입니다. 모든 메뉴를 자유롭게 테스트해 보세요.
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href="/auth?mode=signup"
                  className="rounded-lg bg-amber-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-950 dark:bg-amber-400 dark:text-[#101820]"
                >
                  회원가입
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-[11px] font-bold text-amber-800 underline underline-offset-2 hover:text-amber-950 dark:text-amber-300"
                >
                  종료
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#101820]/95 lg:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_TABS.map((tab) => {
            const isActive = pathname.startsWith(tab.href);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold ${
                  isActive
                    ? "text-accent dark:text-secondary"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <LevelUpToast />
    </div>
  );
}
