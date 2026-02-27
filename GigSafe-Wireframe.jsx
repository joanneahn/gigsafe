import { useState } from "react";

const screens = {
  home: "home",
  contracts: "contracts",
  payments: "payments",
  debts: "debts",
  newGig: "newGig",
  venueDetail: "venueDetail",
};

function formatKRW(n) {
  return new Intl.NumberFormat("ko-KR").format(n);
}

function BottomNav({ active, onNavigate }) {
  const items = [
    { key: "home", icon: "🏠", label: "홈" },
    { key: "contracts", icon: "📋", label: "계약" },
    { key: "payments", icon: "💰", label: "정산" },
    { key: "debts", icon: "⚠️", label: "미수금" },
    { key: "profile", icon: "👤", label: "더보기" },
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800 flex justify-around py-2 px-1 z-50" style={{ maxWidth: 430, margin: "0 auto" }}>
      {items.map((it) => (
        <button key={it.key} onClick={() => onNavigate(it.key)} className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-all ${active === it.key ? "text-amber-400" : "text-zinc-500 hover:text-zinc-300"}`}>
          <span className="text-lg">{it.icon}</span>
          <span className="text-[10px] font-medium">{it.label}</span>
        </button>
      ))}
    </div>
  );
}

function Header({ title, onBack }) {
  return (
    <div className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/50 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="text-zinc-400 hover:text-white text-lg">←</button>
        )}
        <span className="font-bold text-white text-lg tracking-tight">{title || "GigSafe"}</span>
      </div>
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm hover:bg-zinc-700 transition-colors">🔔</button>
        <button className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-sm">🎹</button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div className={`rounded-2xl p-4 flex-1 ${accent ? "bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/20" : "bg-zinc-800/60 border border-zinc-700/40"}`}>
      <div className="text-xs text-zinc-400 mb-1">{icon} {label}</div>
      <div className={`text-xl font-bold tracking-tight ${accent ? "text-amber-400" : "text-white"}`}>{value}</div>
      {sub && <div className="text-xs text-zinc-500 mt-0.5">{sub}</div>}
    </div>
  );
}

function GigCard({ gig, onClick }) {
  const statusColors = {
    confirmed: "bg-emerald-500",
    pending: "bg-amber-500",
    completed: "bg-blue-500",
  };
  const statusLabels = {
    confirmed: "계약완료",
    pending: "확인대기",
    completed: "공연완료",
  };
  return (
    <button onClick={onClick} className="w-full text-left bg-zinc-800/40 hover:bg-zinc-800/70 border border-zinc-700/30 rounded-xl p-4 transition-all active:scale-[0.98]">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusColors[gig.status]}`} />
          <span className="text-sm font-semibold text-white">{gig.date}</span>
          <span className="text-xs text-zinc-500">{gig.time}</span>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${gig.status === "confirmed" ? "bg-emerald-500/20 text-emerald-400" : gig.status === "pending" ? "bg-amber-500/20 text-amber-400" : "bg-blue-500/20 text-blue-400"}`}>
          {statusLabels[gig.status]}
        </span>
      </div>
      <div className="text-sm text-zinc-300">{gig.venue}</div>
      <div className="text-xs text-zinc-500 mt-1">{gig.title}</div>
      <div className="text-sm font-bold text-amber-400 mt-2">₩{formatKRW(gig.pay)}</div>
    </button>
  );
}

function DebtCard({ debt }) {
  const urgencyColor = debt.daysLeft < 180 ? "text-red-400" : debt.daysLeft < 300 ? "text-amber-400" : "text-emerald-400";
  const barPercent = Math.min(((365 - debt.daysLeft) / 365) * 100, 100);
  const barColor = debt.daysLeft < 180 ? "bg-red-500" : debt.daysLeft < 300 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-sm font-semibold text-white">{debt.venue}</div>
          <div className="text-xs text-zinc-500">{debt.date} 공연</div>
        </div>
        <span className={`text-lg font-bold ${urgencyColor}`}>D-{debt.daysLeft}</span>
      </div>
      <div className="text-sm font-bold text-white mb-2">₩{formatKRW(debt.amount)}</div>
      <div className="w-full h-2 bg-zinc-700 rounded-full overflow-hidden mb-2">
        <div className={`h-full rounded-full ${barColor} transition-all`} style={{ width: `${barPercent}%` }} />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-zinc-500">소멸시효 {Math.round(barPercent)}% 경과</span>
        <span className="text-[10px] text-zinc-500">독촉 {debt.reminders}회</span>
      </div>
      <div className="flex gap-2 mt-3">
        {debt.daysLeft < 180 ? (
          <button className="flex-1 bg-red-500/20 text-red-400 text-xs font-medium py-2 rounded-lg hover:bg-red-500/30 transition-colors">내용증명 발송</button>
        ) : (
          <button className="flex-1 bg-amber-500/20 text-amber-400 text-xs font-medium py-2 rounded-lg hover:bg-amber-500/30 transition-colors">독촉 보내기</button>
        )}
        <button className="flex-1 bg-zinc-700/50 text-zinc-300 text-xs font-medium py-2 rounded-lg hover:bg-zinc-700 transition-colors">상세보기</button>
      </div>
    </div>
  );
}

function HomeDashboard({ onNavigate }) {
  const upcomingGigs = [
    { date: "03.01 (토)", time: "20:00", venue: "블루노트 서울", title: "금요 재즈 나이트", pay: 500000, status: "confirmed" },
    { date: "03.08 (토)", time: "19:00", venue: "올댓재즈", title: "스페셜 세션", pay: 350000, status: "pending" },
    { date: "03.15 (토)", time: "21:00", venue: "호텔R 라운지", title: "디너 재즈", pay: 400000, status: "confirmed" },
  ];
  return (
    <div className="px-4 pb-24 pt-4 space-y-5">
      <div>
        <h2 className="text-xl font-bold text-white mb-1">안녕하세요, 조현진님 🎹</h2>
        <p className="text-xs text-zinc-500">오늘도 좋은 연주 되세요</p>
      </div>
      <div className="flex gap-3">
        <StatCard icon="💰" label="이번 달 수입" value="₩2.4M" sub="▲12% 전월 대비" accent />
        <StatCard icon="⚠️" label="미수금" value="₩1.3M" sub="3건 미지급" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white">📅 다가오는 공연</h3>
          <button onClick={() => onNavigate("contracts")} className="text-xs text-amber-400 hover:text-amber-300">전체보기 →</button>
        </div>
        <div className="space-y-2">
          {upcomingGigs.map((g, i) => <GigCard key={i} gig={g} />)}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-bold text-white mb-3">⚠️ 미수금 알림</h3>
        <DebtCard debt={{ venue: "라운지M", date: "2025.08.15", amount: 300000, daysLeft: 142, reminders: 3 }} />
      </div>
    </div>
  );
}

function ContractList({ onNavigate }) {
  const [tab, setTab] = useState("upcoming");
  const contracts = {
    upcoming: [
      { date: "03.01 (토)", time: "20:00", venue: "블루노트 서울", title: "금요 재즈 나이트", pay: 500000, status: "confirmed" },
      { date: "03.08 (토)", time: "19:00", venue: "올댓재즈", title: "스페셜 세션", pay: 350000, status: "pending" },
    ],
    completed: [
      { date: "02.22 (토)", time: "20:00", venue: "재즈바H", title: "위크엔드 재즈", pay: 400000, status: "completed" },
      { date: "02.15 (토)", time: "19:30", venue: "블루노트 서울", title: "발렌타인 스페셜", pay: 600000, status: "completed" },
    ],
  };
  return (
    <div className="px-4 pb-24 pt-4 space-y-4">
      <div className="flex gap-2">
        {[["upcoming", "예정"], ["completed", "완료"], ["disputed", "분쟁"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${tab === k ? "bg-amber-500 text-black" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"}`}>{l}</button>
        ))}
      </div>
      <div className="space-y-2">
        {(contracts[tab] || []).map((g, i) => <GigCard key={i} gig={g} />)}
        {tab === "disputed" && (
          <div className="text-center text-zinc-500 text-sm py-8">분쟁 건이 없습니다 ✌️</div>
        )}
      </div>
    </div>
  );
}

function PaymentsDashboard() {
  const months = ["9월", "10월", "11월", "12월", "1월", "2월"];
  const values = [1800000, 2100000, 1600000, 2800000, 2200000, 2400000];
  const maxVal = Math.max(...values);
  const payments = [
    { date: "02.22", venue: "재즈바H", amount: 400000, status: "completed" },
    { date: "02.15", venue: "블루노트 서울", amount: 600000, status: "completed" },
    { date: "02.08", venue: "호텔R 라운지", amount: 400000, status: "completed" },
    { date: "02.01", venue: "올댓재즈", amount: 350000, status: "completed" },
  ];
  return (
    <div className="px-4 pb-24 pt-4 space-y-5">
      <div className="bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/20 rounded-2xl p-5">
        <div className="text-xs text-amber-400/70 mb-1">2026년 2월 총 수입</div>
        <div className="text-3xl font-bold text-amber-400 tracking-tight">₩{formatKRW(2400000)}</div>
        <div className="text-xs text-zinc-400 mt-1">실수령 (3.3% 공제 후): ₩{formatKRW(2320800)}</div>
      </div>
      <div>
        <h3 className="text-sm font-bold text-white mb-3">📊 월별 수입 추이</h3>
        <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
          <div className="flex items-end justify-between gap-2 h-32">
            {months.map((m, i) => (
              <div key={m} className="flex flex-col items-center gap-1 flex-1">
                <div className="w-full flex justify-center">
                  <div
                    className={`w-6 rounded-t-md transition-all ${i === months.length - 1 ? "bg-amber-500" : "bg-zinc-600"}`}
                    style={{ height: `${(values[i] / maxVal) * 100}px` }}
                  />
                </div>
                <span className="text-[9px] text-zinc-500">{m}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div>
        <h3 className="text-sm font-bold text-white mb-3">💸 최근 입금</h3>
        <div className="space-y-2">
          {payments.map((p, i) => (
            <div key={i} className="flex items-center justify-between bg-zinc-800/40 border border-zinc-700/30 rounded-xl px-4 py-3">
              <div>
                <div className="text-sm text-white font-medium">{p.venue}</div>
                <div className="text-xs text-zinc-500">{p.date}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-emerald-400">+₩{formatKRW(p.amount)}</div>
                <div className="text-[10px] text-zinc-500">입금완료</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DebtsDashboard() {
  const debts = [
    { venue: "라운지M", date: "2025.08.15", amount: 300000, daysLeft: 142, reminders: 3 },
    { venue: "호텔R 라운지", date: "2026.01.20", amount: 600000, daysLeft: 329, reminders: 1 },
    { venue: "바K", date: "2026.02.14", amount: 400000, daysLeft: 353, reminders: 0 },
  ];
  return (
    <div className="px-4 pb-24 pt-4 space-y-5">
      <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 text-center">
        <div className="text-xs text-red-400/70 mb-1">총 미수금</div>
        <div className="text-3xl font-bold text-red-400 tracking-tight">₩{formatKRW(1300000)}</div>
        <div className="text-xs text-zinc-400 mt-1">3건 미지급</div>
      </div>
      <div className="flex gap-2">
        {["긴급순", "금액순", "최신순"].map((f) => (
          <button key={f} className={`px-3 py-1 rounded-full text-xs font-medium ${f === "긴급순" ? "bg-amber-500 text-black" : "bg-zinc-800 text-zinc-400"}`}>{f}</button>
        ))}
      </div>
      <div className="space-y-3">
        {debts.map((d, i) => <DebtCard key={i} debt={d} />)}
      </div>
    </div>
  );
}

function NewGigForm({ onBack }) {
  const [step, setStep] = useState(1);
  const [members, setMembers] = useState([
    { name: "조현진", instrument: "🎹 피아노", pay: 500000, role: "리더" },
    { name: "김재즈", instrument: "🎸 기타", pay: 400000, role: "" },
    { name: "박비트", instrument: "🥁 드럼", pay: 400000, role: "" },
    { name: "이색소폰", instrument: "🎷 색소폰", pay: 300000, role: "" },
  ]);
  const total = 1600000;
  const allocated = members.reduce((s, m) => s + m.pay, 0);

  return (
    <div className="px-4 pb-24 pt-4 space-y-5">
      <div className="flex items-center gap-3 mb-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-1 flex-1">
            <div className={`h-1 flex-1 rounded-full transition-all ${s <= step ? "bg-amber-500" : "bg-zinc-700"}`} />
          </div>
        ))}
      </div>
      <div className="flex gap-4 text-xs text-zinc-500 justify-between px-1">
        <span className={step >= 1 ? "text-amber-400 font-medium" : ""}>공연정보</span>
        <span className={step >= 2 ? "text-amber-400 font-medium" : ""}>멤버·정산</span>
        <span className={step >= 3 ? "text-amber-400 font-medium" : ""}>조건·확인</span>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 mb-1.5 block">공연명 *</label>
            <input defaultValue="금요 재즈 나이트" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none transition-colors" />
          </div>
          <div>
            <label className="text-xs text-zinc-400 mb-1.5 block">업장 선택 *</label>
            <div className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white flex items-center justify-between">
              <span>블루노트 서울</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">S등급</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 mb-1.5 block">공연 날짜 *</label>
              <input type="text" defaultValue="2026.03.01" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 mb-1.5 block">세트 수</label>
              <input type="text" defaultValue="2세트" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 mb-1.5 block">시작 시간 *</label>
              <input type="text" defaultValue="20:00" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 mb-1.5 block">종료 시간 *</label>
              <input type="text" defaultValue="22:00" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 focus:outline-none" />
            </div>
          </div>
          <button onClick={() => setStep(2)} className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl transition-colors">다음 단계 →</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 mb-1.5 block">총 공연비 *</label>
            <div className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-lg font-bold text-amber-400">₩{formatKRW(total)}</div>
          </div>
          <div>
            <label className="text-xs text-zinc-400 mb-3 block">세션 멤버 배분</label>
            <div className="space-y-2">
              {members.map((m, i) => (
                <div key={i} className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{m.instrument}</span>
                      <span className="text-sm text-white font-medium">{m.name}</span>
                      {m.role && <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">{m.role}</span>}
                    </div>
                    <span className="text-xs text-zinc-500">3.3%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">₩{formatKRW(m.pay)}</span>
                    <span className="text-xs text-zinc-500">실수령 ₩{formatKRW(Math.round(m.pay * 0.967))}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button className="w-full border border-dashed border-zinc-600 text-zinc-400 text-sm py-3 rounded-xl hover:border-amber-500 hover:text-amber-400 transition-colors">+ 멤버 추가</button>
          <div className={`text-center text-sm font-medium ${allocated === total ? "text-emerald-400" : "text-red-400"}`}>
            {allocated === total ? "✅ 배분 완료" : `⚠️ 잔액: ₩${formatKRW(total - allocated)}`}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="flex-1 bg-zinc-800 text-zinc-300 font-medium py-3.5 rounded-xl hover:bg-zinc-700 transition-colors">← 이전</button>
            <button onClick={() => setStep(3)} className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl transition-colors">다음 단계 →</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 mb-2 block">입금 예정일 (변제기) *</label>
            <div className="space-y-2">
              {["공연 당일 (2026.03.01)", "공연 후 3일 이내", "공연 후 7일 이내"].map((opt, i) => (
                <label key={i} className={`flex items-center gap-3 bg-zinc-800 border rounded-xl px-4 py-3 cursor-pointer transition-all ${i === 0 ? "border-amber-500 bg-amber-500/10" : "border-zinc-700 hover:border-zinc-600"}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${i === 0 ? "border-amber-500" : "border-zinc-600"}`}>
                    {i === 0 && <div className="w-2 h-2 rounded-full bg-amber-500" />}
                  </div>
                  <span className={`text-sm ${i === 0 ? "text-amber-400" : "text-zinc-300"}`}>{opt}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-4">
            <div className="text-xs text-zinc-400 mb-2">취소 위약금</div>
            <div className="text-sm text-white">공연 <span className="text-amber-400 font-bold">7일 전</span>까지 무료 취소</div>
            <div className="text-sm text-white">이후 취소 시 위약금 <span className="text-red-400 font-bold">30%</span></div>
          </div>
          <div className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-4">
            <div className="text-xs text-zinc-400 mb-3">📋 계약서 미리보기</div>
            <div className="bg-white rounded-lg p-4 text-black text-xs space-y-2">
              <div className="text-center font-bold text-sm border-b pb-2 mb-2">공 연 계 약 서</div>
              <div><strong>공연명:</strong> 금요 재즈 나이트</div>
              <div><strong>일시:</strong> 2026.03.01 20:00~22:00</div>
              <div><strong>장소:</strong> 블루노트 서울</div>
              <div><strong>총 페이:</strong> ₩1,600,000</div>
              <div><strong>변제기:</strong> 2026.03.01</div>
              <div><strong>멤버:</strong> 4인 (조현진 외 3인)</div>
              <div className="text-center text-zinc-400 pt-2">...</div>
            </div>
            <button className="w-full text-xs text-amber-400 mt-2 hover:text-amber-300">PDF 다운로드 ↓</button>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="flex-1 bg-zinc-800 text-zinc-300 font-medium py-3.5 rounded-xl hover:bg-zinc-700 transition-colors">← 이전</button>
            <button className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2">
              📱 카카오톡으로 발송
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GigSafePrototype() {
  const [screen, setScreen] = useState("home");

  const navigate = (s) => setScreen(s);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-zinc-950 relative border-x border-zinc-800/30">
        {screen === "newGig" ? (
          <Header title="공연 등록" onBack={() => navigate("home")} />
        ) : (
          <Header />
        )}

        {screen === "home" && <HomeDashboard onNavigate={navigate} />}
        {screen === "contracts" && <ContractList onNavigate={navigate} />}
        {screen === "payments" && <PaymentsDashboard />}
        {screen === "debts" && <DebtsDashboard />}
        {screen === "newGig" && <NewGigForm onBack={() => navigate("home")} />}

        {screen === "home" && (
          <button
            onClick={() => navigate("newGig")}
            className="fixed bottom-20 right-1/2 translate-x-[200px] w-14 h-14 bg-amber-500 hover:bg-amber-400 rounded-full shadow-lg shadow-amber-500/30 flex items-center justify-center text-2xl text-black transition-all active:scale-90 z-50"
          >
            +
          </button>
        )}

        {screen !== "newGig" && <BottomNav active={screen} onNavigate={navigate} />}
      </div>
    </div>
  );
}
