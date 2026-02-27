"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { DebtCard } from "@/components/ui/DebtCard";
import { formatKRW } from "@/lib/utils";
import { cn } from "@/lib/utils";

type SortKey = "urgent" | "amount" | "recent";

const DEBTS = [
  { id: "1", venue: "라운지M", date: "2025.08.15", amount: 300000, daysLeft: 142, reminders: 3 },
  { id: "2", venue: "호텔R 라운지", date: "2026.01.20", amount: 600000, daysLeft: 329, reminders: 1 },
  { id: "3", venue: "바K", date: "2026.02.14", amount: 400000, daysLeft: 353, reminders: 0 },
];

export default function DebtsPage() {
  const [sort, setSort] = useState<SortKey>("urgent");
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<(typeof DEBTS)[0] | null>(null);
  const router = useRouter();

  const sortedDebts = [...DEBTS].sort((a, b) => {
    if (sort === "urgent") return a.daysLeft - b.daysLeft;
    if (sort === "amount") return b.amount - a.amount;
    return b.date.localeCompare(a.date);
  });

  const totalAmount = DEBTS.reduce((s, d) => s + d.amount, 0);

  const handleLegal = (debt: (typeof DEBTS)[0]) => {
    setSelectedDebt(debt);
    setShowLegalModal(true);
  };

  return (
    <MobileContainer>
      <Header title="미수금 관리" />

      <main className="px-4 pb-28 pt-4 space-y-5">
        {/* 총 미수금 */}
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 text-center">
          <div className="text-xs text-red-400/70 mb-1">총 미수금</div>
          <div className="text-3xl font-bold text-red-400 tracking-tight">
            ₩{formatKRW(totalAmount)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">{DEBTS.length}건 미지급</div>
          <div className="mt-3 flex items-center justify-center gap-1 text-xs text-red-400/70">
            ⚠️ 공연비 소멸시효는 <strong className="text-red-400">1년</strong>입니다
          </div>
        </div>

        {/* 소멸시효 안내 */}
        <div className="bg-zinc-800/60 border border-zinc-700/30 rounded-xl p-3">
          <div className="text-xs font-medium text-zinc-300 mb-1">📋 소멸시효 독촉 타임라인</div>
          <div className="space-y-1 text-[10px] text-zinc-500">
            <div className="flex gap-2"><span className="text-zinc-400 w-10">D+0</span> 변제기 도래 → 입금 확인 알림</div>
            <div className="flex gap-2"><span className="text-zinc-400 w-10">D+7</span> 미입금 → 2차 알림톡</div>
            <div className="flex gap-2"><span className="text-zinc-400 w-10">D+30</span> 내용증명 발송 가능</div>
            <div className="flex gap-2"><span className="text-red-400 w-10">D+180</span> 🚨 소멸시효 6개월 전 경고</div>
            <div className="flex gap-2"><span className="text-red-400 w-10">D+365</span> 소멸시효 만료</div>
          </div>
        </div>

        {/* 정렬 */}
        <div className="flex gap-2">
          {(["urgent", "amount", "recent"] as SortKey[]).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium transition-all",
                sort === s
                  ? "bg-amber-500 text-black"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              )}
            >
              {s === "urgent" ? "긴급순" : s === "amount" ? "금액순" : "최신순"}
            </button>
          ))}
        </div>

        {/* 미수금 목록 */}
        <div className="space-y-3">
          {sortedDebts.map((debt) => (
            <DebtCard
              key={debt.id}
              debt={debt}
              onRemind={() => alert(`${debt.venue}에 독촉 메시지를 발송했습니다.`)}
              onDetail={() => router.push(`/debts/${debt.id}`)}
              onLegal={() => handleLegal(debt)}
            />
          ))}
        </div>
      </main>

      {/* 내용증명 모달 */}
      {showLegalModal && selectedDebt && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowLegalModal(false)}
          />
          <div className="relative w-full max-w-[430px] bg-zinc-900 border-t border-zinc-800 rounded-t-3xl p-6 space-y-4">
            <div className="w-10 h-1 bg-zinc-600 rounded-full mx-auto mb-2" />
            <h3 className="text-lg font-bold text-white">내용증명 발송</h3>
            <p className="text-sm text-zinc-400">
              <strong className="text-white">{selectedDebt.venue}</strong>에 대한 내용증명서를
              자동 작성하여 발송합니다. 내용증명은 소멸시효 중단 효과가 있습니다.
            </p>
            <div className="bg-zinc-800 rounded-xl p-3 text-xs text-zinc-400 space-y-1">
              <div>• 미지급금액: ₩{formatKRW(selectedDebt.amount)}</div>
              <div>• 청구 사유: 공연 용역비 미지급</div>
              <div>• 발송 방법: 우편 + 카카오톡</div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLegalModal(false)}
                className="flex-1 bg-zinc-800 text-zinc-300 text-sm font-medium py-3 rounded-xl hover:bg-zinc-700 transition-colors"
              >
                취소
              </button>
              <button
                onClick={() => {
                  setShowLegalModal(false);
                  alert("내용증명서를 작성 중입니다. PDF가 생성되면 알려드립니다.");
                }}
                className="flex-1 bg-red-500 text-white text-sm font-bold py-3 rounded-xl hover:bg-red-400 transition-colors"
              >
                내용증명 발송
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </MobileContainer>
  );
}
