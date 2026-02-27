"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { cn, getTrustGradeColor } from "@/lib/utils";

type Grade = "S" | "A" | "B" | "C" | "F" | "all";

const VENUES = [
  {
    id: "1",
    name: "블루노트 서울",
    category: "재즈바",
    grade: "S" as const,
    onTimeRate: 98,
    totalGigs: 142,
    avgDelay: 0,
    badges: ["fast_payer", "verified"],
    address: "마포구 서교동",
  },
  {
    id: "2",
    name: "올댓재즈",
    category: "재즈바",
    grade: "A" as const,
    onTimeRate: 91,
    totalGigs: 87,
    avgDelay: 1.2,
    badges: ["verified"],
    address: "서대문구 연희동",
  },
  {
    id: "3",
    name: "호텔R 라운지",
    category: "호텔",
    grade: "A" as const,
    onTimeRate: 89,
    totalGigs: 56,
    avgDelay: 2.1,
    badges: [],
    address: "중구 을지로",
  },
  {
    id: "4",
    name: "재즈바H",
    category: "재즈바",
    grade: "B" as const,
    onTimeRate: 74,
    totalGigs: 33,
    avgDelay: 5.3,
    badges: [],
    address: "용산구 이태원동",
  },
  {
    id: "5",
    name: "라운지M",
    category: "라운지",
    grade: "C" as const,
    onTimeRate: 52,
    totalGigs: 21,
    avgDelay: 18.5,
    badges: ["caution"],
    address: "강남구 청담동",
  },
  {
    id: "6",
    name: "바K",
    category: "라이브바",
    grade: "C" as const,
    onTimeRate: 48,
    totalGigs: 15,
    avgDelay: 22.0,
    badges: ["repeat_offender"],
    address: "마포구 홍익동",
  },
];

const badgeConfig = {
  fast_payer: { label: "빠른 정산", color: "text-emerald-400 bg-emerald-500/15" },
  verified: { label: "인증완료", color: "text-blue-400 bg-blue-500/15" },
  repeat_offender: { label: "상습 미지급", color: "text-red-400 bg-red-500/15" },
  caution: { label: "주의", color: "text-amber-400 bg-amber-500/15" },
};

const gradeFilters: { key: Grade; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "S", label: "S등급" },
  { key: "A", label: "A등급" },
  { key: "B", label: "B등급" },
  { key: "C", label: "C/F" },
];

export default function VenuesPage() {
  const [gradeFilter, setGradeFilter] = useState<Grade>("all");
  const [search, setSearch] = useState("");
  const router = useRouter();

  const filtered = VENUES.filter((v) => {
    const grade = v.grade as Grade;
    const matchGrade =
      gradeFilter === "all"
        ? true
        : gradeFilter === "C"
        ? grade === "C" || grade === "F"
        : grade === gradeFilter;
    const matchSearch = v.name.includes(search) || v.address.includes(search);
    return matchGrade && matchSearch;
  });

  return (
    <MobileContainer>
      <Header title="업장 탐색" />

      <main className="px-4 pb-28 pt-4 space-y-4">
        {/* 검색 */}
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">
            🔍
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="업장명, 지역 검색..."
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none transition-colors"
          />
        </div>

        {/* 등급 필터 */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {gradeFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => setGradeFilter(f.key)}
              className={cn(
                "flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all",
                gradeFilter === f.key
                  ? "bg-amber-500 text-black"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* 등급 가이드 */}
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-3">
          <div className="text-[10px] font-medium text-zinc-400 mb-1.5">신뢰 등급 기준</div>
          <div className="flex gap-3 text-[10px] text-zinc-500">
            <span>S: 정시 95%+</span>
            <span>A: 85%+</span>
            <span>B: 70%+</span>
            <span>C: 50%+</span>
            <span className="text-red-400">F: 50% 미만</span>
          </div>
        </div>

        {/* 업장 목록 */}
        <div className="space-y-2">
          {filtered.map((venue, i) => (
            <button
              key={venue.id}
              onClick={() => router.push(`/venues/${venue.id}`)}
              className="w-full text-left bg-zinc-800/40 hover:bg-zinc-800/70 border border-zinc-700/30 rounded-xl p-4 transition-all active:scale-[0.98]"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">{venue.name}</span>
                    <span
                      className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded font-bold",
                        getTrustGradeColor(venue.grade)
                      )}
                    >
                      {venue.grade}
                    </span>
                    {i === 0 && (
                      <span className="text-[10px] text-amber-400">👑 #1</span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    {venue.category} · {venue.address}
                  </div>
                </div>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {venue.onTimeRate}%
                </span>
              </div>

              {/* 정시지급률 바 */}
              <div className="w-full h-1.5 bg-zinc-700 rounded-full overflow-hidden mb-2">
                <div
                  className={cn(
                    "h-full rounded-full",
                    venue.onTimeRate >= 90
                      ? "bg-emerald-500"
                      : venue.onTimeRate >= 70
                      ? "bg-amber-500"
                      : "bg-red-500"
                  )}
                  style={{ width: `${venue.onTimeRate}%` }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  {venue.badges.map((badge) => (
                    <span
                      key={badge}
                      className={cn(
                        "text-[9px] px-1.5 py-0.5 rounded font-medium",
                        badgeConfig[badge as keyof typeof badgeConfig]?.color
                      )}
                    >
                      {badgeConfig[badge as keyof typeof badgeConfig]?.label}
                    </span>
                  ))}
                </div>
                <span className="text-[10px] text-zinc-600">공연 {venue.totalGigs}회</span>
              </div>
            </button>
          ))}
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
