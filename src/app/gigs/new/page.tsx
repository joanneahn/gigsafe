"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { VenueSearch } from "@/components/ui/VenueSearch";
import { CalendarPicker } from "@/components/ui/CalendarPicker";
import { formatKRW, calcNetAmount } from "@/lib/utils";
import { cn } from "@/lib/utils";

type TaxType = "3.3" | "8.8" | "none";

interface MemberForm {
  name: string;
  instrument: string;
  pay_amount: number;
  tax_type: TaxType;
  role: string;
}

type PaymentDueOption = "same_day" | "3_days" | "7_days";

const PAYMENT_DUE_OPTIONS: { key: PaymentDueOption; label: string }[] = [
  { key: "same_day", label: "공연 당일" },
  { key: "3_days", label: "공연 후 3일 이내" },
  { key: "7_days", label: "공연 후 7일 이내" },
];

const DEFAULT_MEMBERS: MemberForm[] = [
  { name: "조현진", instrument: "🎹 피아노", pay_amount: 500000, tax_type: "3.3", role: "리더" },
  { name: "김재즈", instrument: "🎸 기타", pay_amount: 400000, tax_type: "3.3", role: "" },
  { name: "박비트", instrument: "🥁 드럼", pay_amount: 400000, tax_type: "3.3", role: "" },
  { name: "이색소폰", instrument: "🎷 색소폰", pay_amount: 300000, tax_type: "3.3", role: "" },
];

const TOTAL_PAY = 1600000;

function StepIndicator({ step }: { step: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all duration-300",
              s <= step ? "bg-amber-500" : "bg-zinc-700"
            )}
          />
        ))}
      </div>
      <div className="flex justify-between text-xs px-0.5">
        <span className={step >= 1 ? "text-amber-400 font-medium" : "text-zinc-500"}>
          공연정보
        </span>
        <span className={step >= 2 ? "text-amber-400 font-medium" : "text-zinc-500"}>
          멤버·정산
        </span>
        <span className={step >= 3 ? "text-amber-400 font-medium" : "text-zinc-500"}>
          조건·확인
        </span>
      </div>
    </div>
  );
}

interface SelectedVenue {
  id: string;
  name: string;
  grade: string;
}

function Step1({ onNext }: { onNext: () => void }) {
  const [title, setTitle] = useState("금요 재즈 나이트");
  const [venue, setVenue] = useState<SelectedVenue | null>({
    id: "1",
    name: "블루노트 서울",
    grade: "S",
  });
  const [gigDate, setGigDate] = useState("2026.03.01");
  const [showCalendar, setShowCalendar] = useState(false);
  const [sets, setSets] = useState("2세트");
  const [startTime, setStartTime] = useState("20:00");
  const [endTime, setEndTime] = useState("22:00");
  const [notes, setNotes] = useState("");

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">공연명 *</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none transition-colors"
          placeholder="공연명을 입력하세요"
        />
      </div>

      {/* 업장 선택 — VenueSearch 컴포넌트 */}
      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">업장 선택 *</label>
        <VenueSearch value={venue} onChange={setVenue} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* 공연 날짜 — CalendarPicker 연동 */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">공연 날짜 *</label>
          <button
            type="button"
            onClick={() => setShowCalendar(true)}
            className="w-full bg-zinc-800 border border-zinc-700 hover:border-amber-500/50 rounded-xl px-4 py-3 text-sm text-white flex items-center justify-between transition-colors"
          >
            <span>{gigDate || "날짜 선택"}</span>
            <span className="text-zinc-500 text-base">📅</span>
          </button>
        </div>
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">세트 수</label>
          <input
            type="text"
            value={sets}
            onChange={(e) => setSets(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">시작 시간 *</label>
          <input
            type="text"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">종료 시간 *</label>
          <input
            type="text"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">특이사항</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none resize-none h-20"
          placeholder="리허설 여부, 드레스코드, 주차 등..."
        />
      </div>

      <button
        onClick={onNext}
        className="w-full bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-bold py-3.5 rounded-xl transition-all"
      >
        다음 단계 →
      </button>

      {/* 달력 모달 */}
      {showCalendar && (
        <CalendarPicker
          value={gigDate}
          onChange={(date) => setGigDate(date)}
          onClose={() => setShowCalendar(false)}
        />
      )}
    </div>
  );
}

function Step2({
  members,
  onNext,
  onPrev,
}: {
  members: MemberForm[];
  onNext: () => void;
  onPrev: () => void;
}) {
  const allocated = members.reduce((s, m) => s + m.pay_amount, 0);
  const diff = TOTAL_PAY - allocated;
  const isBalanced = diff === 0;

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">총 공연비 *</label>
        <div className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-lg font-bold text-amber-400">
          ₩{formatKRW(TOTAL_PAY)}
        </div>
      </div>

      <div>
        <label className="text-xs text-zinc-400 mb-3 block">세션 멤버 배분</label>
        <div className="space-y-2">
          {members.map((m, i) => (
            <div key={i} className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-3">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{m.instrument}</span>
                  <span className="text-sm text-white font-medium">{m.name}</span>
                  {m.role && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                      {m.role}
                    </span>
                  )}
                </div>
                <span className="text-xs text-zinc-500">{m.tax_type}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">₩{formatKRW(m.pay_amount)}</span>
                <span className="text-xs text-zinc-500">
                  실수령 ₩{formatKRW(calcNetAmount(m.pay_amount, m.tax_type))}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className="w-full border border-dashed border-zinc-600 text-zinc-400 text-sm py-3 rounded-xl hover:border-amber-500 hover:text-amber-400 transition-colors">
        + 멤버 추가
      </button>

      <div
        className={cn(
          "text-center text-sm font-medium py-2 rounded-xl",
          isBalanced
            ? "bg-emerald-500/10 text-emerald-400"
            : "bg-red-500/10 text-red-400"
        )}
      >
        {isBalanced
          ? "✅ 배분 완료 — 총액과 일치합니다"
          : `⚠️ 잔액: ₩${formatKRW(Math.abs(diff))} ${diff > 0 ? "미배분" : "초과"}`}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onPrev}
          className="flex-1 bg-zinc-800 text-zinc-300 font-medium py-3.5 rounded-xl hover:bg-zinc-700 transition-colors"
        >
          ← 이전
        </button>
        <button
          onClick={onNext}
          className="flex-1 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-bold py-3.5 rounded-xl transition-all"
        >
          다음 단계 →
        </button>
      </div>
    </div>
  );
}

function Step3({ onPrev }: { onPrev: () => void }) {
  const [selectedDue, setSelectedDue] = useState<PaymentDueOption>("same_day");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center text-3xl">
          ✅
        </div>
        <div className="text-xl font-bold text-white">계약서 발송 완료!</div>
        <div className="text-sm text-zinc-400">
          4명의 멤버에게 카카오톡으로<br />계약 확인 요청을 보냈습니다.
        </div>
        <div className="w-full bg-zinc-800/60 border border-zinc-700/30 rounded-xl p-4 text-left text-xs text-zinc-400 space-y-1">
          <div>✉️ 조현진 (리더) — 발송완료</div>
          <div>✉️ 김재즈 — 발송완료</div>
          <div>✉️ 박비트 — 발송완료</div>
          <div>✉️ 이색소폰 — 발송완료</div>
        </div>
        <div className="text-xs text-zinc-500">
          모든 멤버가 확인하면 계약이 확정됩니다
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs text-zinc-400 mb-2 block">입금 예정일 (변제기) *</label>
        <div className="space-y-2">
          {PAYMENT_DUE_OPTIONS.map((opt) => (
            <label
              key={opt.key}
              className={cn(
                "flex items-center gap-3 border rounded-xl px-4 py-3 cursor-pointer transition-all",
                selectedDue === opt.key
                  ? "border-amber-500 bg-amber-500/10"
                  : "border-zinc-700 bg-zinc-800/40 hover:border-zinc-600"
              )}
            >
              <div
                className={cn(
                  "w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                  selectedDue === opt.key ? "border-amber-500" : "border-zinc-600"
                )}
              >
                {selectedDue === opt.key && (
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                )}
              </div>
              <input
                type="radio"
                name="due"
                value={opt.key}
                checked={selectedDue === opt.key}
                onChange={() => setSelectedDue(opt.key)}
                className="sr-only"
              />
              <span
                className={cn(
                  "text-sm",
                  selectedDue === opt.key ? "text-amber-400" : "text-zinc-300"
                )}
              >
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 취소 조항 */}
      <div className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-4">
        <div className="text-xs text-zinc-400 mb-2">취소 위약금</div>
        <div className="text-sm text-white">
          공연 <span className="text-amber-400 font-bold">7일 전</span>까지 무료 취소
        </div>
        <div className="text-sm text-zinc-300 mt-1">
          이후 취소 시 위약금 <span className="text-red-400 font-bold">30%</span>
        </div>
        <button className="text-xs text-zinc-500 hover:text-zinc-300 mt-2">
          조건 변경 →
        </button>
      </div>

      {/* 계약서 미리보기 */}
      <div className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-4">
        <div className="text-xs text-zinc-400 mb-3">📋 계약서 미리보기</div>
        <div className="bg-white rounded-lg p-4 text-black text-xs space-y-2">
          <div className="text-center font-bold text-sm border-b border-gray-200 pb-2 mb-2">
            공 연 계 약 서
          </div>
          <div>
            <strong>공연명:</strong> 금요 재즈 나이트
          </div>
          <div>
            <strong>일시:</strong> 2026.03.01 20:00~22:00
          </div>
          <div>
            <strong>장소:</strong> 블루노트 서울
          </div>
          <div>
            <strong>총 페이:</strong> ₩1,600,000
          </div>
          <div>
            <strong>변제기:</strong> 2026.03.01
          </div>
          <div>
            <strong>멤버:</strong> 4인 (조현진 외 3인)
          </div>
          <div>
            <strong>취소:</strong> 7일 전 무료 / 이후 30% 위약금
          </div>
          <div className="text-center text-gray-400 pt-1">
            본 계약서는 법적 효력을 가집니다.
          </div>
        </div>
        <button className="w-full text-xs text-amber-400 mt-2 hover:text-amber-300 transition-colors">
          📄 PDF 다운로드 ↓
        </button>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onPrev}
          className="flex-1 bg-zinc-800 text-zinc-300 font-medium py-3.5 rounded-xl hover:bg-zinc-700 transition-colors"
        >
          ← 이전
        </button>
        <button
          onClick={() => setSubmitted(true)}
          className="flex-1 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
        >
          📱 카카오톡으로 발송
        </button>
      </div>
    </div>
  );
}

export default function NewGigPage() {
  const [step, setStep] = useState(1);
  const router = useRouter();
  const members = DEFAULT_MEMBERS;

  return (
    <MobileContainer>
      <Header title="공연 등록" showBack onBack={() => router.push("/dashboard")} />

      <main className="px-4 pb-10 pt-4 space-y-5">
        <StepIndicator step={step} />

        {step === 1 && <Step1 onNext={() => setStep(2)} />}
        {step === 2 && (
          <Step2
            members={members}
            onNext={() => setStep(3)}
            onPrev={() => setStep(1)}
          />
        )}
        {step === 3 && <Step3 onPrev={() => setStep(2)} />}
      </main>
    </MobileContainer>
  );
}
