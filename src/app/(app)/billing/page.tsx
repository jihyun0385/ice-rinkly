"use client";

import React from "react";
import { useHockey } from "@/components/providers/hockey-store";

export default function BillingPage() {
  const { invoices, resetDemoData } = useHockey();
  const currentInvoice = invoices[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-primary">회비 및 납부 관리</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          팀별 회비 청구 및 계좌이체 납부 확인 내역을 조회합니다.
        </p>
      </div>

      {currentInvoice && (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#131d28]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {currentInvoice.teamName} · 이번 달 회비
              </p>
              <p className="mt-1.5 text-3xl font-extrabold text-primary">
                {currentInvoice.amount.toLocaleString("ko-KR")}원
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                납부 완료
              </span>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                납부일 {currentInvoice.paidAt} · {currentInvoice.method}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-surface p-3.5 text-xs text-slate-600 dark:bg-[#0d151e] dark:text-slate-300">
            초기 MVP에서는 계좌이체 및 팀 관리자 납부 확인 방식을 지원하며, 후속 단계에서 국내 PG 자동결제를 연동합니다.
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#131d28] sm:p-6">
        <h2 className="text-base font-extrabold text-primary">납부 내역</h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-bold text-primary">{inv.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {inv.teamName} · 납부기한 {inv.dueDate} · {inv.method}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-primary">
                  {inv.amount.toLocaleString("ko-KR")}원
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  {inv.status === "PAID" ? "납부 완료" : "미납"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 dark:border-slate-700 dark:bg-[#131d28]/70">
        <div>
          <p className="text-xs font-bold text-primary">
            UI 프로토타입 로컬 데이터 초기화
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            브라우저에 임시 저장된 테스트 일정·경기·팀 데이터를 초기 샘플 상태로 되돌립니다.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-surface dark:border-slate-700 dark:bg-[#0d151e] dark:text-slate-300 dark:hover:bg-slate-800"
        >
          초기 데이터로 리셋
        </button>
      </section>
    </div>
  );
}
