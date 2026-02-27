"use client";

import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { formatKRW } from "@/lib/utils";
import { cn } from "@/lib/utils";

const months = ["9월", "10월", "11월", "12월", "1월", "2월"];
const values = [1800000, 2100000, 1600000, 2800000, 2200000, 2400000];
const maxVal = Math.max(...values);

const recentPayments = [
  { date: "02.22", venue: "재즈바H", amount: 400000, status: "completed" },
  { date: "02.15", venue: "블루노트 서울", amount: 600000, status: "completed" },
  { date: "02.08", venue: "호텔R 라운지", amount: 400000, status: "completed" },
  { date: "02.01", venue: "올댓재즈", amount: 350000, status: "completed" },
];

const pendingPayments = [
  { date: "03.01", venue: "블루노트 서울", amount: 500000, status: "pending" },
  { date: "03.08", venue: "올댓재즈", amount: 350000, status: "pending" },
];

type TabKey = "income" | "pending" | "report";

export default function PaymentsPage() {
  const [tab, setTab] = useState<TabKey>("income");
  const totalGross = 2400000;
  const totalNet = Math.round(totalGross * (1 - 0.033));

  return (
    <MobileContainer>
      <Header title="정산" />

      <main className="px-4 pb-28 pt-4 space-y-5">
        {/* 탭 */}
        <div className="flex gap-2">
          {(["income", "pending", "report"] as TabKey[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-medium transition-all",
                tab === t
                  ? "bg-amber-500 text-black"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              )}
            >
              {t === "income" ? "수입 내역" : t === "pending" ? "입금 대기" : "연간 리포트"}
            </button>
          ))}
        </div>

        {tab === "income" && (
          <>
            {/* 이번 달 요약 */}
            <div className="bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/20 rounded-2xl p-5">
              <div className="text-xs text-amber-400/70 mb-1">2026년 2월 총 수입</div>
              <div className="text-3xl font-bold text-amber-400 tracking-tight">
                ₩{formatKRW(totalGross)}
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                실수령 (3.3% 공제 후): ₩{formatKRW(totalNet)}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="text-center">
                  <div className="text-lg font-bold text-white">4</div>
                  <div className="text-[10px] text-zinc-500">공연 수</div>
                </div>
                <div className="text-center border-x border-zinc-700">
                  <div className="text-lg font-bold text-white">₩{formatKRW(totalGross - totalNet)}</div>
                  <div className="text-[10px] text-zinc-500">원천세</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-emerald-400">₩{formatKRW(totalNet)}</div>
                  <div className="text-[10px] text-zinc-500">실수령</div>
                </div>
              </div>
            </div>

            {/* 월별 차트 */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">📊 월별 수입 추이</h3>
              <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
                <div className="flex items-end justify-between gap-2 h-32">
                  {months.map((m, i) => (
                    <div key={m} className="flex flex-col items-center gap-1 flex-1">
                      <div className="w-full flex justify-center">
                        <div
                          className={cn(
                            "w-6 rounded-t-md transition-all",
                            i === months.length - 1 ? "bg-amber-500" : "bg-zinc-600"
                          )}
                          style={{ height: `${(values[i] / maxVal) * 100}px` }}
                        />
                      </div>
                      <span className="text-[9px] text-zinc-500">{m}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-center text-[10px] text-zinc-500">
                  최고: ₩{formatKRW(maxVal)} (12월)
                </div>
              </div>
            </div>

            {/* 최근 입금 */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">💸 최근 입금</h3>
              {recentPayments.map((p, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-zinc-800/40 border border-zinc-700/30 rounded-xl px-4 py-3"
                >
                  <div>
                    <div className="text-sm text-white font-medium">{p.venue}</div>
                    <div className="text-xs text-zinc-500">{p.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-emerald-400">
                      +₩{formatKRW(p.amount)}
                    </div>
                    <div className="text-[10px] text-zinc-500">입금완료</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "pending" && (
          <div className="space-y-3">
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-center">
              <div className="text-xs text-amber-400/70 mb-1">입금 대기 중</div>
              <div className="text-2xl font-bold text-amber-400">
                ₩{formatKRW(850000)}
              </div>
              <div className="text-xs text-zinc-400 mt-1">2건</div>
            </div>
            {pendingPayments.map((p, i) => (
              <div
                key={i}
                className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl px-4 py-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="text-sm font-medium text-white">{p.venue}</div>
                    <div className="text-xs text-zinc-500">공연일 {p.date}</div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                    입금대기
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">
                    ₩{formatKRW(p.amount)}
                  </span>
                  <button className="text-xs text-amber-400 hover:text-amber-300">
                    독촉 →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "report" && (
          <div className="space-y-4">
            <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-2xl p-5">
              <div className="text-xs text-zinc-400 mb-1">2025년 연간 소득</div>
              <div className="text-2xl font-bold text-white">₩{formatKRW(24800000)}</div>
              <div className="text-xs text-zinc-500 mt-1">
                원천세 ₩{formatKRW(818400)} 기납부
              </div>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <div className="text-sm font-medium text-amber-400 mb-2">
                💡 종합소득세 신고 안내
              </div>
              <div className="text-xs text-zinc-400 space-y-1">
                <div>• 신고 기간: 5월 1일 ~ 5월 31일</div>
                <div>• 사업소득(3.3%) 납부 영수증 준비</div>
                <div>• 필요 경비 공제 항목 확인</div>
              </div>
            </div>

            <button className="w-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-sm font-medium py-3.5 rounded-xl hover:bg-zinc-700 transition-colors">
              📥 소득 명세서 다운로드
            </button>
          </div>
        )}
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
