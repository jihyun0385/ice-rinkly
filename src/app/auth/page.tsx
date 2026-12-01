"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useState } from "react";
import { useHockey } from "@/components/providers/hockey-store";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { TeamRole } from "@/types/hockey";

const ROLE_OPTIONS: {
  value: TeamRole;
  emoji: string;
  label: string;
  desc: string;
}[] = [
  {
    value: "MEMBER",
    emoji: "🏒",
    label: "멤버",
    desc: "훈련·경기 참여 신청, 출석 체크, 골·어시스트 기록 및 피드백 확인",
  },
  {
    value: "COACH",
    emoji: "📋",
    label: "코치",
    desc: "멤버별 훈련·경기 피드백 작성 및 다음 추천 드릴 안내",
  },
  {
    value: "TEAM_ADMIN",
    emoji: "🛡️",
    label: "관리자",
    desc: "팀 스케줄·회원·회비 운영 및 공식 경기 기록 검수",
  },
];

function getSafeNextPath(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/auth")) {
    return null;
  }
  return raw;
}

function AuthPageContent() {
  const searchParams = useSearchParams();
  const initialMode =
    searchParams.get("mode") === "signup" ? "SIGNUP" : "LOGIN";
  const nextPath = getSafeNextPath(searchParams.get("next"));

  return (
    <AuthPageInner
      key={initialMode}
      initialMode={initialMode}
      nextPath={nextPath}
    />
  );
}

function AuthPageInner({
  initialMode,
  nextPath,
}: {
  initialMode: "SIGNUP" | "LOGIN";
  nextPath: string | null;
}) {
  const router = useRouter();
  const {
    isAuthenticated,
    isHydrated,
    registerMember,
    loginWithEmail,
    startDemo,
  } = useHockey();

  const [mode, setMode] = useState<"SIGNUP" | "LOGIN">(initialMode);
  const [name, setName] = useState("김지현");
  const [email, setEmail] = useState("member@rinkly.kr");
  const [password, setPassword] = useState("1234");
  const [role, setRole] = useState<TeamRole>("MEMBER");

  const navigateAfterAuth = (targetRole: TeamRole) => {
    if (nextPath && !(nextPath.startsWith("/admin") && targetRole !== "TEAM_ADMIN")) {
      router.push(nextPath);
      return;
    }
    router.push("/dashboard");
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    registerMember({
      name,
      email,
      position: role === "COACH" ? "COACH" : "FW",
      role,
    });
    navigateAfterAuth(role);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedRole = loginWithEmail(email);
    navigateAfterAuth(resolvedRole);
  };

  const handleQuickDemo = (demoRole: TeamRole) => {
    startDemo(demoRole);
    navigateAfterAuth(demoRole);
  };

  return (
    <div className="min-h-screen bg-surface text-foreground flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#101820]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/logo-icon.png"
              alt="RINKLY Symbol"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg object-contain"
            />
            <Image
              src="/images/rinkly-wordmark-dark.png"
              alt="RINKLY"
              width={100}
              height={22}
              className="h-5 w-auto object-contain dark:hidden"
            />
            <Image
              src="/images/rinkly-wordmark-white.png"
              alt="RINKLY"
              width={100}
              height={22}
              className="hidden h-5 w-auto object-contain dark:block"
            />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle showLabel />
            {isHydrated && isAuthenticated ? (
              <Link
                href="/dashboard"
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                마이페이지
              </Link>
            ) : (
              <Link
                href="/"
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                서비스 소개
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131d28] sm:p-8">
          {nextPath && !isAuthenticated && (
            <div className="mb-4 rounded-xl bg-blue-50/80 px-3.5 py-2.5 text-xs font-semibold text-blue-800 dark:bg-blue-500/15 dark:text-blue-200">
              로그인하면 요청하신 메뉴로 바로 이동합니다.
            </div>
          )}

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 rounded-2xl bg-surface p-1 dark:bg-[#0d151e]">
            <button
              type="button"
              onClick={() => setMode("LOGIN")}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                mode === "LOGIN"
                  ? "bg-[#101820] text-white shadow-2xs dark:bg-secondary dark:text-[#101820]"
                  : "text-slate-500 hover:text-primary dark:text-slate-400"
              }`}
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => setMode("SIGNUP")}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                mode === "SIGNUP"
                  ? "bg-[#101820] text-white shadow-2xs dark:bg-secondary dark:text-[#101820]"
                  : "text-slate-500 hover:text-primary dark:text-slate-400"
              }`}
            >
              회원가입
            </button>
          </div>

          {mode === "SIGNUP" ? (
            <form onSubmit={handleSignup} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  이름 *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 김지현"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  이메일 *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  비밀번호 *
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0d151e]"
                />
              </div>

              {/* Simple Role Selector: 멤버 / 코치 / 관리자 */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  가입 유형 *
                </label>
                <div className="space-y-2">
                  {ROLE_OPTIONS.map((opt) => {
                    const selected = role === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setRole(opt.value)}
                        className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                          selected
                            ? "border-accent bg-blue-50/60 shadow-2xs dark:border-secondary dark:bg-secondary/15"
                            : "border-slate-200 bg-white hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e] dark:hover:bg-slate-800/70"
                        }`}
                      >
                        <span className="text-xl">{opt.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-extrabold text-primary">
                            {opt.label}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {opt.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-[#101820] py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800 dark:bg-secondary dark:text-[#101820] dark:hover:bg-[#a3cae2]"
              >
                회원가입 완료
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-5">
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    이메일
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary dark:border-slate-700 dark:bg-[#0d151e]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    비밀번호
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-primary dark:border-slate-700 dark:bg-[#0d151e]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#101820] py-3 text-sm font-bold text-white hover:bg-slate-800 dark:bg-secondary dark:text-[#101820]"
                >
                  로그인
                </button>
              </form>

              <div className="border-t border-slate-100 pt-4 space-y-3 dark:border-slate-800">
                <div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    테스트 계정 빠른 입력 (비밀번호: 1234)
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("member@rinkly.kr");
                        setPassword("1234");
                      }}
                      className="rounded-xl border border-slate-200 bg-surface py-2 text-[11px] font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e]"
                    >
                      🏒 멤버 입력
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("coach@rinkly.kr");
                        setPassword("1234");
                      }}
                      className="rounded-xl border border-slate-200 bg-surface py-2 text-[11px] font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e]"
                    >
                      📋 코치 입력
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("admin@rinkly.kr");
                        setPassword("1234");
                      }}
                      className="rounded-xl border border-slate-200 bg-surface py-2 text-[11px] font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e]"
                    >
                      🛡️ 관리자 입력
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    가입 없이 역할별 체험하기
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickDemo("MEMBER")}
                      className="rounded-xl border border-slate-200 bg-surface py-2.5 text-xs font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e]"
                    >
                      🏒 멤버
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickDemo("COACH")}
                      className="rounded-xl border border-slate-200 bg-surface py-2.5 text-xs font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e]"
                    >
                      📋 코치
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickDemo("TEAM_ADMIN")}
                      className="rounded-xl border border-slate-200 bg-surface py-2.5 text-xs font-bold text-primary hover:border-secondary dark:border-slate-700 dark:bg-[#0d151e]"
                    >
                      🛡️ 관리자
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-300 border-t-accent" />
        </div>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}
