"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { StatCard } from "@/components/ui/StatCard";
import { GigCard, type GigCardData } from "@/components/ui/GigCard";
import { DebtCard } from "@/components/ui/DebtCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/utils";

type ScheduleTab = "gig" | "rehearsal";
type ShareSheetItem = { type: "gig"; data: GigCardData } | { type: "rehearsal"; data: RehearsalData };

function encodeShareData(data: unknown): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}

interface RehearsalData {
  id: string;
  date: string;
  time: string;
  location: string;
  title: string;
  members: number;
  duration: string;
}

const MOCK_GIGS: GigCardData[] = [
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
];

const MOCK_REHEARSALS: RehearsalData[] = [
  {
    id: "r1",
    date: "02.28 (금)",
    time: "15:00",
    location: "홍대 스튜디오A",
    title: "금요 재즈 나이트 리허설",
    members: 4,
    duration: "2시간",
  },
  {
    id: "r2",
    date: "03.06 (목)",
    time: "14:00",
    location: "자체 연습실",
    title: "스페셜 세션 합주",
    members: 3,
    duration: "3시간",
  },
];

const MOCK_DEBT = {
  venue: "라운지M",
  date: "2025.08.15",
  amount: 300000,
  daysLeft: 142,
  reminders: 3,
};

function RehearsalCard({
  rehearsal,
  onClick,
}: {
  rehearsal: RehearsalData;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-zinc-800/60 border border-zinc-700/40 hover:bg-zinc-800 rounded-xl p-4 text-left transition-all active:scale-[0.98]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-medium shrink-0">
              합주
            </span>
            <span className="text-xs text-zinc-400 truncate">
              {rehearsal.date} {rehearsal.time}
            </span>
          </div>
          <p className="text-sm font-semibold text-white truncate">{rehearsal.title}</p>
          <p className="text-xs text-zinc-500 mt-0.5 truncate">📍 {rehearsal.location}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xs text-zinc-400">{rehearsal.members}명</div>
          <div className="text-xs text-zinc-500 mt-0.5">{rehearsal.duration}</div>
        </div>
      </div>
    </button>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [scheduleTab, setScheduleTab] = useState<ScheduleTab>("gig");
  const [showFabModal, setShowFabModal] = useState(false);
  const [shareSheet, setShareSheet] = useState<ShareSheetItem | null>(null);

  const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  function getGigShareUrl(gig: GigCardData): string {
    const data = {
      title: gig.title, date: gig.date, startTime: gig.time, endTime: "",
      setCount: "", venue: gig.venue, venueAddress: "",
      status: gig.status === "disputed" ? "pending" : gig.status,
      organizer: "", notes: "",
    };
    return `${window.location.origin}${bp}/share/gig/s?d=${encodeShareData(data)}`;
  }

  function getRehearsalShareUrl(r: RehearsalData): string {
    const data = {
      items: [{
        title: r.title, date: r.date, startTime: r.time, endTime: "",
        location: r.location, locationDetail: "", members: `${r.members}명`,
        notes: `총 ${r.duration}`, status: "upcoming" as const,
      }],
    };
    return `${window.location.origin}${bp}/share/rehearsal/s?d=${encodeShareData(data)}`;
  }

  function handleShare(url: string, title: string) {
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      alert("링크가 복사되었습니다.");
    }
  }

  return (
    <MobileContainer>
      <Header />

      <main className="px-4 pb-28 pt-4 space-y-5">
        {/* 인사말 */}
        <div>
          <h2 className="text-xl font-bold text-white mb-1">
            안녕하세요, 조현진님 🎹
          </h2>
          <p className="text-xs text-zinc-500">오늘도 좋은 연주 되세요</p>
        </div>

        {/* 통계 카드 */}
        <div className="flex gap-3">
          <StatCard
            icon="💰"
            label="이번 달 수입"
            value="₩2.4M"
            sub="▲12% 전월 대비"
            accent
          />
          <StatCard
            icon="⚠️"
            label="미수금"
            value="₩1.3M"
            sub="3건 미지급"
          />
        </div>

        {/* 다가오는 일정 (공연 / 합주 탭) */}
        <div className="space-y-3">
          <SectionHeader
            title="📅 다가오는 일정"
            action={{
              label: "전체보기",
              onClick: () => router.push("/contracts"),
            }}
          />

          {/* 탭 필터 */}
          <div className="flex gap-2 bg-zinc-800/60 p-1 rounded-xl">
            <button
              onClick={() => setScheduleTab("gig")}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                scheduleTab === "gig"
                  ? "bg-amber-500 text-black"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              🎵 공연
            </button>
            <button
              onClick={() => setScheduleTab("rehearsal")}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                scheduleTab === "rehearsal"
                  ? "bg-blue-500 text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              🥁 합주
            </button>
          </div>

          {/* 공연 목록 */}
          {scheduleTab === "gig" && (
            <div className="space-y-2">
              {MOCK_GIGS.map((gig) => (
                <GigCard
                  key={gig.id}
                  gig={gig}
                  onClick={() => setShareSheet({ type: "gig", data: gig })}
                />
              ))}
            </div>
          )}

          {/* 합주 목록 */}
          {scheduleTab === "rehearsal" && (
            <div className="space-y-2">
              {MOCK_REHEARSALS.length > 0 ? (
                MOCK_REHEARSALS.map((r) => (
                  <RehearsalCard key={r.id} rehearsal={r} onClick={() => setShareSheet({ type: "rehearsal", data: r })} />
                ))
              ) : (
                <div className="text-center py-8 text-zinc-500 text-sm">
                  다가오는 합주가 없습니다
                </div>
              )}
            </div>
          )}
        </div>

        {/* 미수금 알림 */}
        <div className="space-y-3">
          <SectionHeader
            title="⚠️ 미수금 알림"
            action={{
              label: "전체보기",
              onClick: () => router.push("/debts"),
            }}
          />
          <DebtCard
            debt={MOCK_DEBT}
            onRemind={() => alert("독촉 메시지를 발송했습니다.")}
            onDetail={() => router.push("/debts")}
          />
        </div>

        {/* 빠른 액션 */}
        <div className="space-y-3">
          <SectionHeader title="⚡ 빠른 액션" />
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowFabModal(true)}
              className="bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 rounded-xl p-4 text-left transition-all active:scale-95"
            >
              <div className="text-xl mb-1">➕</div>
              <div className="text-sm font-semibold text-amber-400">일정 등록</div>
              <div className="text-xs text-zinc-500 mt-0.5">공연 · 합주 등록</div>
            </button>
            <button
              onClick={() => router.push("/venues")}
              className="bg-zinc-800/60 border border-zinc-700/30 hover:bg-zinc-800 rounded-xl p-4 text-left transition-all active:scale-95"
            >
              <div className="text-xl mb-1">🏪</div>
              <div className="text-sm font-semibold text-white">업장 탐색</div>
              <div className="text-xs text-zinc-500 mt-0.5">신뢰도 확인</div>
            </button>
          </div>
        </div>
      </main>

      {/* FAB */}
      <button
        onClick={() => setShowFabModal(true)}
        className="fixed bottom-24 right-1/2 translate-x-[195px] w-14 h-14 bg-amber-500 hover:bg-amber-400 rounded-full shadow-lg shadow-amber-500/30 flex items-center justify-center text-2xl text-black font-bold transition-all active:scale-90 z-50"
        aria-label="일정 등록"
      >
        +
      </button>

      {/* FAB 선택 모달 */}
      {showFabModal && (
        <>
          {/* 배경 */}
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowFabModal(false)}
          />
          {/* 바텀 시트 */}
          <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
            <div className="w-full max-w-[430px] bg-zinc-900 border-t border-zinc-800 rounded-t-3xl pointer-events-auto pb-safe">
              {/* 핸들 */}
              <div className="flex justify-center pt-3 pb-4">
                <div className="w-10 h-1 bg-zinc-600 rounded-full" />
              </div>

              <div className="px-5 pb-8 space-y-3">
                <p className="text-base font-bold text-white text-center mb-4">
                  무엇을 등록할까요?
                </p>

                {/* 공연 등록 */}
                <button
                  onClick={() => {
                    setShowFabModal(false);
                    router.push("/gigs/new");
                  }}
                  className="w-full flex items-center gap-4 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 rounded-2xl p-4 text-left transition-all active:scale-95"
                >
                  <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center text-2xl shrink-0">
                    🎵
                  </div>
                  <div>
                    <div className="text-sm font-bold text-amber-400">공연 등록</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      계약서 작성 · 멤버 정산 · 미수금 관리
                    </div>
                  </div>
                  <span className="ml-auto text-zinc-500">›</span>
                </button>

                {/* 합주 등록 */}
                <button
                  onClick={() => {
                    setShowFabModal(false);
                    router.push("/rehearsals/new");
                  }}
                  className="w-full flex items-center gap-4 bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 rounded-2xl p-4 text-left transition-all active:scale-95"
                >
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center text-2xl shrink-0">
                    🥁
                  </div>
                  <div>
                    <div className="text-sm font-bold text-blue-400">합주 등록</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      연습 일정 · 장소 · 참여 멤버 관리
                    </div>
                  </div>
                  <span className="ml-auto text-zinc-500">›</span>
                </button>

                {/* 취소 */}
                <button
                  onClick={() => setShowFabModal(false)}
                  className="w-full py-3 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  취소
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 일정 공유 바텀시트 */}
      {shareSheet && (
        <>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setShareSheet(null)} />
          <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
            <div className="w-full max-w-[430px] bg-zinc-900 border-t border-zinc-800 rounded-t-3xl pointer-events-auto pb-safe">
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-zinc-600 rounded-full" />
              </div>

              <div className="px-5 pb-8 space-y-3">
                {/* 일정 요약 */}
                {shareSheet.type === "gig" ? (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium">🎵 공연</span>
                      <span className="text-xs text-zinc-400">{shareSheet.data.date} {shareSheet.data.time}</span>
                    </div>
                    <p className="text-sm font-bold text-white">{shareSheet.data.title}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">📍 {shareSheet.data.venue}</p>
                  </div>
                ) : (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-medium">🥁 합주</span>
                      <span className="text-xs text-zinc-400">{shareSheet.data.date} {shareSheet.data.time}</span>
                    </div>
                    <p className="text-sm font-bold text-white">{shareSheet.data.title}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">📍 {shareSheet.data.location}</p>
                  </div>
                )}

                {/* 상세보기 */}
                <button
                  onClick={() => {
                    setShareSheet(null);
                    if (shareSheet.type === "gig") router.push(`/contracts/${shareSheet.data.id}`);
                  }}
                  className="w-full flex items-center gap-3 bg-zinc-800/60 border border-zinc-700/40 hover:bg-zinc-800 rounded-2xl p-4 text-left transition-all active:scale-95"
                >
                  <div className="w-10 h-10 bg-zinc-700/60 rounded-xl flex items-center justify-center text-lg shrink-0">📄</div>
                  <div>
                    <div className="text-sm font-bold text-white">상세보기</div>
                    <div className="text-xs text-zinc-500 mt-0.5">계약 정보 · 정산 내역 확인</div>
                  </div>
                  <span className="ml-auto text-zinc-500">›</span>
                </button>

                {/* 링크 공유 */}
                <button
                  onClick={() => {
                    const url = shareSheet.type === "gig"
                      ? getGigShareUrl(shareSheet.data)
                      : getRehearsalShareUrl(shareSheet.data);
                    const title = shareSheet.type === "gig"
                      ? `공연 정보 — ${shareSheet.data.title}`
                      : `합주 일정 — ${shareSheet.data.title}`;
                    handleShare(url, title);
                    setShareSheet(null);
                  }}
                  className="w-full flex items-center gap-3 bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 rounded-2xl p-4 text-left transition-all active:scale-95"
                >
                  <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-lg shrink-0">🔗</div>
                  <div>
                    <div className="text-sm font-bold text-blue-400">링크 공유</div>
                    <div className="text-xs text-zinc-500 mt-0.5">앱 없이 바로 볼 수 있는 링크</div>
                  </div>
                  <span className="ml-auto text-zinc-500">›</span>
                </button>

                {/* 취소 */}
                <button onClick={() => setShareSheet(null)} className="w-full py-3 text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
                  취소
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <BottomNav />
    </MobileContainer>
  );
}
