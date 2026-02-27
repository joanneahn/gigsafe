"use client";

import { useRouter, useParams } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { formatKRW, calcNetAmount } from "@/lib/utils";
import { cn } from "@/lib/utils";

const MOCK_CONTRACT = {
  id: "1",
  status: "confirmed" as const,
  gig_title: "금요 재즈 나이트",
  venue_name: "블루노트 서울",
  venue_trust_grade: "S",
  gig_date: "2026.03.01",
  set_start_time: "20:00",
  set_end_time: "22:00",
  set_count: 2,
  total_pay: 1600000,
  payment_due_date: "2026.03.01",
  free_cancel_days: 7,
  penalty_rate: 30,
  members: [
    { name: "조현진", instrument: "🎹 피아노", pay_amount: 500000, tax_type: "3.3" as const, role: "리더" },
    { name: "김재즈", instrument: "🎸 기타", pay_amount: 400000, tax_type: "3.3" as const, role: "" },
    { name: "박비트", instrument: "🥁 드럼", pay_amount: 400000, tax_type: "3.3" as const, role: "" },
    { name: "이색소폰", instrument: "🎷 색소폰", pay_amount: 300000, tax_type: "3.3" as const, role: "" },
  ],
};

const statusConfig = {
  confirmed: { label: "계약완료", color: "bg-emerald-500/20 text-emerald-400" },
  pending: { label: "확인대기", color: "bg-amber-500/20 text-amber-400" },
  completed: { label: "공연완료", color: "bg-blue-500/20 text-blue-400" },
  disputed: { label: "분쟁중", color: "bg-red-500/20 text-red-400" },
  cancelled: { label: "취소됨", color: "bg-zinc-700/50 text-zinc-400" },
};

export default function ContractDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const contract = MOCK_CONTRACT;
  const status = statusConfig[contract.status];

  return (
    <MobileContainer>
      <Header title="계약 상세" showBack />

      <main className="px-4 pb-28 pt-4 space-y-4">
        {/* 상태 뱃지 */}
        <div className="flex items-center gap-2">
          <span className={cn("text-xs px-3 py-1 rounded-full font-medium", status.color)}>
            {status.label}
          </span>
          <span className="text-xs text-zinc-500">
            계약 ID: #{params.id}
          </span>
        </div>

        {/* 공연 정보 */}
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4 space-y-3">
          <h2 className="text-base font-bold text-white">{contract.gig_title}</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">📍 업장</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-white">{contract.venue_name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold">
                  {contract.venue_trust_grade}등급
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">📅 날짜</span>
              <span className="text-sm text-white">{contract.gig_date}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">🕐 시간</span>
              <span className="text-sm text-white">
                {contract.set_start_time} ~ {contract.set_end_time} ({contract.set_count}세트)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">💰 총 페이</span>
              <span className="text-sm font-bold text-amber-400">
                ₩{formatKRW(contract.total_pay)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">📆 입금 예정일</span>
              <span className="text-sm text-white">{contract.payment_due_date}</span>
            </div>
          </div>
        </div>

        {/* 취소 조항 */}
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
          <div className="text-xs text-zinc-400 mb-2">취소 조항</div>
          <div className="text-sm text-white">
            공연 <span className="text-amber-400 font-bold">{contract.free_cancel_days}일 전</span>까지 무료 취소
          </div>
          <div className="text-sm text-zinc-300 mt-1">
            이후 취소 시 위약금 <span className="text-red-400 font-bold">{contract.penalty_rate}%</span>
          </div>
        </div>

        {/* 멤버 정산 */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-white">세션 멤버 배분</h3>
          {contract.members.map((member, i) => (
            <div
              key={i}
              className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-3"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{member.instrument}</span>
                  <span className="text-sm font-medium text-white">{member.name}</span>
                  {member.role && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                      {member.role}
                    </span>
                  )}
                </div>
                <span className="text-xs text-zinc-500">{member.tax_type}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  ₩{formatKRW(member.pay_amount)}
                </span>
                <span className="text-xs text-zinc-500">
                  실수령 ₩{formatKRW(calcNetAmount(member.pay_amount, member.tax_type))}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-3 pt-2">
          <button className="flex-1 border border-zinc-700 text-zinc-300 text-sm font-medium py-3 rounded-xl hover:bg-zinc-800 transition-colors">
            📄 PDF 보기
          </button>
          <button className="flex-1 bg-amber-500/20 text-amber-400 text-sm font-medium py-3 rounded-xl hover:bg-amber-500/30 transition-colors">
            📱 카톡 재발송
          </button>
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
