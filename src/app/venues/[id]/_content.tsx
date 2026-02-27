"use client";

import { useRouter, useParams } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { cn, getTrustGradeColor } from "@/lib/utils";

const VENUE = {
  id: "1",
  name: "블루노트 서울",
  category: "재즈바",
  grade: "S" as const,
  address: "마포구 서교동 400-1",
  onTimeRate: 98,
  totalGigs: 142,
  avgDelay: 0,
  badges: ["fast_payer", "verified"],
  reviews: [
    {
      id: "1",
      reviewer: "뮤지션 A",
      date: "2026.02",
      paymentSpeed: 5,
      communication: 5,
      facility: 4,
      wouldWorkAgain: true,
      comment: "항상 공연 당일 입금해주십니다. 매우 신뢰할 수 있는 업장입니다.",
    },
    {
      id: "2",
      reviewer: "뮤지션 B",
      date: "2026.01",
      paymentSpeed: 5,
      communication: 4,
      facility: 5,
      wouldWorkAgain: true,
      comment: "시설이 좋고 사운드 시스템이 훌륭합니다.",
    },
    {
      id: "3",
      reviewer: "뮤지션 C",
      date: "2025.12",
      paymentSpeed: 4,
      communication: 5,
      facility: 4,
      wouldWorkAgain: true,
      comment: "대화가 잘 되는 업장입니다. 리허설 시간도 충분히 줍니다.",
    },
  ],
};

function StarRating({ score }: { score: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= score ? "text-amber-400" : "text-zinc-600"} style={{ fontSize: 10 }}>
          ★
        </span>
      ))}
    </div>
  );
}

export default function VenueDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const venue = VENUE;
  const avgScore = Math.round(
    venue.reviews.reduce((s, r) => s + r.paymentSpeed + r.communication + r.facility, 0) /
      (venue.reviews.length * 3) * 10
  ) / 10;

  return (
    <MobileContainer>
      <Header title={venue.name} showBack />

      <main className="px-4 pb-28 pt-4 space-y-4">
        {/* 헤더 카드 */}
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="text-lg font-bold text-white">{venue.name}</h2>
              <div className="text-xs text-zinc-500 mt-0.5">{venue.category} · {venue.address}</div>
            </div>
            <span className={cn("text-lg font-black px-3 py-1 rounded-xl", getTrustGradeColor(venue.grade))}>
              {venue.grade}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3">
            <div className="text-center">
              <div className="text-xl font-bold text-emerald-400">{venue.onTimeRate}%</div>
              <div className="text-[10px] text-zinc-500">정시지급률</div>
            </div>
            <div className="text-center border-x border-zinc-700">
              <div className="text-xl font-bold text-white">{venue.totalGigs}</div>
              <div className="text-[10px] text-zinc-500">총 공연 수</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-white">{venue.avgDelay === 0 ? "0일" : `${venue.avgDelay}일`}</div>
              <div className="text-[10px] text-zinc-500">평균 지연</div>
            </div>
          </div>
        </div>

        {/* 배지 */}
        <div className="flex gap-2">
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">
            ⚡ 빠른 정산
          </span>
          <span className="text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 font-medium">
            ✓ 인증완료
          </span>
        </div>

        {/* 종합 평점 */}
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="text-3xl font-bold text-amber-400">{avgScore}</div>
            <div>
              <StarRating score={Math.round(avgScore)} />
              <div className="text-xs text-zinc-500 mt-0.5">{venue.reviews.length}개 리뷰</div>
            </div>
          </div>
          <div className="space-y-1.5">
            {["정산 속도", "소통", "시설"].map((label, i) => {
              const avg = Math.round(
                venue.reviews.reduce(
                  (s, r) => s + [r.paymentSpeed, r.communication, r.facility][i],
                  0
                ) / venue.reviews.length * 10
              ) / 10;
              return (
                <div key={label} className="flex items-center gap-3">
                  <span className="text-xs text-zinc-500 w-14">{label}</span>
                  <div className="flex-1 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${(avg / 5) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-amber-400 w-6 text-right">{avg}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 리뷰 목록 */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-white">리뷰</h3>
          {venue.reviews.map((review) => (
            <div key={review.id} className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-zinc-700 flex items-center justify-center text-xs">
                    🎵
                  </div>
                  <span className="text-xs text-zinc-400">{review.reviewer}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-zinc-600">{review.date}</span>
                  {review.wouldWorkAgain && (
                    <span className="text-[10px] text-emerald-400">재방문 의사 ✓</span>
                  )}
                </div>
              </div>
              {review.comment && (
                <p className="text-xs text-zinc-300 leading-relaxed">{review.comment}</p>
              )}
            </div>
          ))}
        </div>

        {/* 액션 */}
        <button
          onClick={() => router.push("/gigs/new")}
          className="w-full bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-bold py-3.5 rounded-xl transition-all"
        >
          이 업장으로 공연 등록 →
        </button>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
