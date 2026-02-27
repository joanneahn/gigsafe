"use client";

import { useRouter, useParams } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { formatKRW, getUrgencyColor, getUrgencyBarColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

const MOCK_DEBT = {
  id: "1",
  venue: "라운지M",
  date: "2025.08.15",
  amount: 300000,
  daysLeft: 142,
  daysElapsed: 223,
  reminders: [
    { date: "2025.09.15", type: "카카오톡", status: "읽음" },
    { date: "2025.10.15", type: "카카오톡", status: "읽음" },
    { date: "2025.11.15", type: "카카오톡", status: "발송" },
  ],
  statueExpiry: "2026.08.15",
  legalCertified: false,
};

export default function DebtDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const debt = MOCK_DEBT;
  const barPercent = Math.min(((365 - debt.daysLeft) / 365) * 100, 100);
  const barColor = getUrgencyBarColor(debt.daysLeft);
  const urgencyColor = getUrgencyColor(debt.daysLeft);

  return (
    <MobileContainer>
      <Header title="미수금 상세" showBack />

      <main className="px-4 pb-28 pt-4 space-y-4">
        {/* 업장 정보 */}
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="text-lg font-bold text-white">{debt.venue}</h2>
              <div className="text-xs text-zinc-500 mt-0.5">{debt.date} 공연</div>
            </div>
            <span className={cn("text-2xl font-bold tabular-nums", urgencyColor)}>
              D-{debt.daysLeft}
            </span>
          </div>

          <div className="text-2xl font-bold text-white mb-3">
            ₩{formatKRW(debt.amount)}
          </div>

          {/* 소멸시효 바 */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] text-zinc-500">
              <span>소멸시효 진행률</span>
              <span>{Math.round(barPercent)}% 경과</span>
            </div>
            <div className="w-full h-3 bg-zinc-700 rounded-full overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all", barColor)}
                style={{ width: `${barPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>공연일 {debt.date}</span>
              <span>만료 {debt.statueExpiry}</span>
            </div>
          </div>
        </div>

        {/* 경고 배너 */}
        {debt.daysLeft < 180 && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex gap-2">
            <span className="text-red-400 flex-shrink-0">🚨</span>
            <div className="text-xs text-red-400">
              <strong>소멸시효 {debt.daysLeft}일 남았습니다.</strong><br />
              내용증명을 발송하면 소멸시효가 중단됩니다.
            </div>
          </div>
        )}

        {/* 독촉 이력 */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-white">독촉 이력 ({debt.reminders.length}회)</h3>
          {debt.reminders.map((r, i) => (
            <div
              key={i}
              className="flex items-center justify-between bg-zinc-800/40 border border-zinc-700/30 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">📱</span>
                <div>
                  <div className="text-xs font-medium text-white">{r.type} 독촉</div>
                  <div className="text-[10px] text-zinc-500">{r.date}</div>
                </div>
              </div>
              <span
                className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full",
                  r.status === "읽음"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-zinc-700 text-zinc-400"
                )}
              >
                {r.status}
              </span>
            </div>
          ))}
        </div>

        {/* 법적 조치 가이드 */}
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-white">⚖️ 법적 조치 가이드</h3>
          <div className="space-y-2">
            <div className="flex gap-3">
              <span className={cn("text-sm", !debt.legalCertified ? "text-zinc-600" : "text-emerald-400")}>
                {debt.legalCertified ? "✅" : "○"}
              </span>
              <div>
                <div className="text-xs font-medium text-white">1단계: 내용증명 발송</div>
                <div className="text-[10px] text-zinc-500">소멸시효 중단 효과 발생</div>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-sm text-zinc-600">○</span>
              <div>
                <div className="text-xs font-medium text-zinc-400">2단계: 소액소송 제기</div>
                <div className="text-[10px] text-zinc-600">3,000만원 이하 간편 소송</div>
              </div>
            </div>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="space-y-2">
          <button className="w-full bg-amber-500/20 text-amber-400 text-sm font-bold py-3.5 rounded-xl hover:bg-amber-500/30 transition-colors active:scale-95">
            📱 독촉 메시지 발송
          </button>
          <button className="w-full bg-red-500/20 text-red-400 text-sm font-bold py-3.5 rounded-xl hover:bg-red-500/30 transition-colors active:scale-95">
            📄 내용증명서 작성
          </button>
          <button className="w-full bg-zinc-800 text-zinc-300 text-sm font-medium py-3.5 rounded-xl hover:bg-zinc-700 transition-colors">
            ⚖️ 소액소송 가이드
          </button>
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
