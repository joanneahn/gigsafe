"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { CalendarPicker } from "@/components/ui/CalendarPicker";
import { cn } from "@/lib/utils";

interface MemberEntry {
  id: string;
  name: string;
  instrument: string;
}

const DEFAULT_MEMBERS: MemberEntry[] = [
  { id: "1", name: "조현진", instrument: "🎹 피아노" },
  { id: "2", name: "김재즈", instrument: "🎸 기타" },
  { id: "3", name: "박비트", instrument: "🥁 드럼" },
];

function StepIndicator({ step }: { step: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1">
        {[1, 2].map((s) => (
          <div
            key={s}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all duration-300",
              s <= step ? "bg-blue-500" : "bg-zinc-700"
            )}
          />
        ))}
      </div>
      <div className="flex justify-between text-xs px-0.5">
        <span className={step >= 1 ? "text-blue-400 font-medium" : "text-zinc-500"}>
          합주 정보
        </span>
        <span className={step >= 2 ? "text-blue-400 font-medium" : "text-zinc-500"}>
          확인
        </span>
      </div>
    </div>
  );
}

function Step1({ onNext }: { onNext: (data: RehearsalFormData) => void }) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [members, setMembers] = useState<MemberEntry[]>(DEFAULT_MEMBERS);
  const [notes, setNotes] = useState("");

  function removeMember(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }

  function addMember() {
    const name = prompt("멤버 이름을 입력하세요");
    if (!name?.trim()) return;
    setMembers((prev) => [
      ...prev,
      { id: `m_${Date.now()}`, name: name.trim(), instrument: "🎵" },
    ]);
  }

  function handleNext() {
    onNext({ title, location, date, startTime, endTime, members, notes });
  }

  const isValid = title.trim() && date && startTime;

  return (
    <div className="space-y-4">
      {/* 합주 제목 */}
      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">합주 제목 *</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="예: 3월 정기 합주"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none transition-colors"
        />
      </div>

      {/* 장소 */}
      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">장소</label>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="예: 홍대 스튜디오A, 자체 연습실..."
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none transition-colors"
        />
      </div>

      {/* 날짜 + 시간 */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">날짜 *</label>
          <button
            type="button"
            onClick={() => setShowCalendar(true)}
            className="w-full bg-zinc-800 border border-zinc-700 hover:border-blue-500/50 rounded-xl px-4 py-3 text-sm text-left flex items-center justify-between transition-colors"
          >
            <span className={date ? "text-white" : "text-zinc-500"}>
              {date || "날짜 선택"}
            </span>
            <span className="text-zinc-500 text-base">📅</span>
          </button>
        </div>
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">시작 시간 *</label>
          <input
            type="text"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            placeholder="14:00"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">종료 시간</label>
        <input
          type="text"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          placeholder="17:00"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* 참여 멤버 */}
      <div>
        <label className="text-xs text-zinc-400 mb-2 block">참여 멤버</label>
        <div className="space-y-2">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between bg-zinc-800/60 border border-zinc-700/40 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{m.instrument}</span>
                <span className="text-sm text-white">{m.name}</span>
              </div>
              <button
                type="button"
                onClick={() => removeMember(m.id)}
                className="text-zinc-600 hover:text-red-400 text-xs transition-colors"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addMember}
          className="mt-2 w-full border border-dashed border-zinc-600 text-zinc-400 text-sm py-3 rounded-xl hover:border-blue-500 hover:text-blue-400 transition-colors"
        >
          + 멤버 추가
        </button>
      </div>

      {/* 특이사항 */}
      <div>
        <label className="text-xs text-zinc-400 mb-1.5 block">메모</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none resize-none h-20"
          placeholder="준비물, 곡목, 주차 안내 등..."
        />
      </div>

      <button
        onClick={handleNext}
        disabled={!isValid}
        className="w-full bg-blue-500 hover:bg-blue-400 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 text-white font-bold py-3.5 rounded-xl transition-all"
      >
        다음 단계 →
      </button>

      {showCalendar && (
        <CalendarPicker
          value={date}
          onChange={(d) => setDate(d)}
          onClose={() => setShowCalendar(false)}
        />
      )}
    </div>
  );
}

interface RehearsalFormData {
  title: string;
  location: string;
  date: string;
  startTime: string;
  endTime: string;
  members: MemberEntry[];
  notes: string;
}

function Step2({
  data,
  onPrev,
}: {
  data: RehearsalFormData;
  onPrev: () => void;
}) {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
        <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center text-3xl">
          🥁
        </div>
        <div className="text-xl font-bold text-white">합주 등록 완료!</div>
        <div className="text-sm text-zinc-400">
          {data.members.length}명의 멤버에게<br />합주 일정을 공유했습니다.
        </div>
        <div className="w-full bg-zinc-800/60 border border-zinc-700/30 rounded-xl p-4 text-left text-xs text-zinc-400 space-y-1">
          {data.members.map((m) => (
            <div key={m.id}>✉️ {m.name} — 발송완료</div>
          ))}
        </div>
        <button
          onClick={() => router.push("/dashboard")}
          className="w-full bg-blue-500 hover:bg-blue-400 text-white font-bold py-3.5 rounded-xl transition-all active:scale-95"
        >
          홈으로 →
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 합주 요약 */}
      <div className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-base">🥁</span>
          <span className="text-sm font-bold text-white">{data.title || "(제목 없음)"}</span>
        </div>
        <div className="grid grid-cols-2 gap-y-2 text-xs">
          <div className="text-zinc-500">날짜</div>
          <div className="text-white font-medium">{data.date || "—"}</div>
          <div className="text-zinc-500">시간</div>
          <div className="text-white font-medium">
            {data.startTime}{data.endTime ? ` ~ ${data.endTime}` : ""}
          </div>
          <div className="text-zinc-500">장소</div>
          <div className="text-white font-medium">{data.location || "—"}</div>
          <div className="text-zinc-500">멤버</div>
          <div className="text-white font-medium">{data.members.length}명</div>
        </div>
        {data.notes && (
          <div className="border-t border-zinc-700/40 pt-2 text-xs text-zinc-400">
            {data.notes}
          </div>
        )}
      </div>

      {/* 멤버 목록 */}
      <div>
        <p className="text-xs text-zinc-400 mb-2">참여 멤버</p>
        <div className="flex flex-wrap gap-2">
          {data.members.map((m) => (
            <span
              key={m.id}
              className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 border border-zinc-700/50 rounded-full text-xs text-zinc-300"
            >
              {m.instrument} {m.name}
            </span>
          ))}
        </div>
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
          className="flex-1 bg-blue-500 hover:bg-blue-400 active:scale-95 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
        >
          📱 카카오톡 공유
        </button>
      </div>
    </div>
  );
}

export default function NewRehearsalPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<RehearsalFormData | null>(null);
  const router = useRouter();

  return (
    <MobileContainer>
      <Header title="합주 등록" showBack onBack={() => router.push("/dashboard")} />

      <main className="px-4 pb-10 pt-4 space-y-5">
        <StepIndicator step={step} />

        {step === 1 && (
          <Step1
            onNext={(data) => {
              setFormData(data);
              setStep(2);
            }}
          />
        )}
        {step === 2 && formData && (
          <Step2 data={formData} onPrev={() => setStep(1)} />
        )}
      </main>
    </MobileContainer>
  );
}
