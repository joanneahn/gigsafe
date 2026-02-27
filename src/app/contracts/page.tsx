"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { GigCard, type GigCardData } from "@/components/ui/GigCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

type TabKey = "upcoming" | "completed" | "disputed";

const CONTRACTS: Record<TabKey, GigCardData[]> = {
  upcoming: [
    {
      id: "1",
      date: "03.01 (토)",
      time: "20:00",
      venue: "블루노트 서울",
      title: "금요 재즈 나이트",
      pay: 500000,
      status: "confirmed",
    },
    {
      id: "2",
      date: "03.08 (토)",
      time: "19:00",
      venue: "올댓재즈",
      title: "스페셜 세션",
      pay: 350000,
      status: "pending",
    },
    {
      id: "3",
      date: "03.15 (토)",
      time: "21:00",
      venue: "호텔R 라운지",
      title: "디너 재즈",
      pay: 400000,
      status: "confirmed",
    },
  ],
  completed: [
    {
      id: "4",
      date: "02.22 (토)",
      time: "20:00",
      venue: "재즈바H",
      title: "위크엔드 재즈",
      pay: 400000,
      status: "completed",
    },
    {
      id: "5",
      date: "02.15 (토)",
      time: "19:30",
      venue: "블루노트 서울",
      title: "발렌타인 스페셜",
      pay: 600000,
      status: "completed",
    },
    {
      id: "6",
      date: "02.08 (토)",
      time: "20:00",
      venue: "호텔R 라운지",
      title: "위클리 재즈",
      pay: 400000,
      status: "completed",
    },
  ],
  disputed: [],
};

const tabs: { key: TabKey; label: string; count?: number }[] = [
  { key: "upcoming", label: "예정", count: 3 },
  { key: "completed", label: "완료", count: 3 },
  { key: "disputed", label: "분쟁" },
];

export default function ContractsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("upcoming");
  const router = useRouter();

  const gigs = CONTRACTS[activeTab];

  return (
    <MobileContainer>
      <Header title="내 계약" />

      <main className="px-4 pb-28 pt-4 space-y-4">
        {/* 탭 */}
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all",
                activeTab === tab.key
                  ? "bg-amber-500 text-black"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              )}
            >
              {tab.label}
              {tab.count != null && (
                <span
                  className={cn(
                    "text-[10px] font-bold px-1 rounded",
                    activeTab === tab.key ? "bg-black/20" : "bg-zinc-700"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* 계약 목록 */}
        {gigs.length > 0 ? (
          <div className="space-y-2">
            {gigs.map((gig) => (
              <GigCard
                key={gig.id}
                gig={gig}
                onClick={() => router.push(`/contracts/${gig.id}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="✌️"
            title="분쟁 건이 없습니다"
            description="깔끔하게 정산이 완료된 상태예요"
          />
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => router.push("/gigs/new")}
        className="fixed bottom-24 right-1/2 translate-x-[195px] w-14 h-14 bg-amber-500 hover:bg-amber-400 rounded-full shadow-lg shadow-amber-500/30 flex items-center justify-center text-2xl text-black font-bold transition-all active:scale-90 z-50"
        aria-label="공연 등록"
      >
        +
      </button>

      <BottomNav />
    </MobileContainer>
  );
}
