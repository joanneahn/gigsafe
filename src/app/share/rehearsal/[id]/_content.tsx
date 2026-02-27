"use client";

import { useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { REHEARSAL_DATA } from "../../shareData";

interface RehearsalEntry {
  title: string; date: string; startTime: string; endTime: string;
  location: string; locationDetail: string; members: string; notes: string;
  status: "upcoming" | "completed";
}
interface RehearsalData { items: RehearsalEntry[] }

function decode<T>(encoded: string): T | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(encoded)))) as T; }
  catch { return null; }
}

function ShareRehearsalContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const id = params?.id as string;
  const encoded = searchParams.get("d");
  const data: RehearsalData =
    id === "local" ? REHEARSAL_DATA :
    encoded        ? (decode<RehearsalData>(encoded) ?? REHEARSAL_DATA) :
                     REHEARSAL_DATA;

  const [tab, setTab] = useState<"upcoming" | "completed">("upcoming");
  const [saved, setSaved] = useState(false);

  const upcoming  = data.items.filter(i => i.status === "upcoming");
  const completed = data.items.filter(i => i.status === "completed");
  const filtered  = tab === "upcoming" ? upcoming : completed;

  function handleSave() { window.print(); setSaved(true); setTimeout(() => setSaved(false), 2000); }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 16px 40px" }}>
      <div className="print-card" style={{ width: "100%", maxWidth: 400, background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, overflow: "hidden", boxShadow: "0 32px 64px rgba(0,0,0,0.6)" }}>
        <div style={{ height: 4, background: "linear-gradient(90deg,#3b82f6,#60a5fa,#818cf8)" }} />
        <div style={{ padding: "24px 24px 28px" }}>

          {/* 헤더 */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 16 }}>🥁</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#60a5fa" }}>GigSafe · 합주 일정</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#52525b", background: "rgba(255,255,255,0.05)", padding: "3px 10px", borderRadius: 99 }}>{data.items.length}회</span>
          </div>

          {/* 탭 */}
          <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 4, marginBottom: 18, gap: 4 }}>
            {(["upcoming", "completed"] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "9px 0", borderRadius: 9, border: "none", background: tab === t ? (t === "upcoming" ? "#3b82f6" : "rgba(255,255,255,0.1)") : "transparent", color: tab === t ? (t === "upcoming" ? "#fff" : "#d1d5db") : "#6b7280", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
                {t === "upcoming" ? `📅 예정 (${upcoming.length})` : `✅ 완료 (${completed.length})`}
              </button>
            ))}
          </div>

          {/* 일정 목록 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 0", fontSize: 13, color: "#52525b" }}>해당 일정이 없습니다</div>
            ) : filtered.map((r, i) => (
              <div key={i} style={{ background: r.status === "upcoming" ? "rgba(59,130,246,0.07)" : "rgba(255,255,255,0.03)", border: `1px solid ${r.status === "upcoming" ? "rgba(59,130,246,0.2)" : "rgba(255,255,255,0.06)"}`, borderRadius: 16, padding: "16px 18px" }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: r.status === "completed" ? "#71717a" : "#fff", marginBottom: 10 }}>{r.title}</div>
                <div style={{ display: "flex", gap: 16, marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 2 }}>날짜</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: r.status === "upcoming" ? "#93c5fd" : "#71717a" }}>{r.date}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 2 }}>시간</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#d1d5db" }}>{r.startTime}{r.endTime ? ` ~ ${r.endTime}` : ""}</div>
                  </div>
                </div>
                <div style={{ marginBottom: r.members ? 8 : 0 }}>
                  <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 2 }}>📍 장소</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#e5e7eb" }}>{r.location}</div>
                  {r.locationDetail && <div style={{ fontSize: 11, color: "#52525b", marginTop: 1 }}>{r.locationDetail}</div>}
                </div>
                {r.members && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
                    {r.members.split(",").map((m, mi) => (
                      <span key={mi} style={{ fontSize: 11, color: "#9ca3af", background: "rgba(255,255,255,0.06)", padding: "3px 9px", borderRadius: 99, border: "1px solid rgba(255,255,255,0.07)" }}>{m.trim()}</span>
                    ))}
                  </div>
                )}
                {r.notes && <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 10, marginTop: 10, fontSize: 12, color: "#6b7280", lineHeight: 1.6, whiteSpace: "pre-line" }}>{r.notes}</div>}
              </div>
            ))}
          </div>

          {/* 액션 버튼 */}
          <div className="no-print" style={{ display: "flex", gap: 8, marginTop: 20 }}>
            <button onClick={handleSave} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", color: saved ? "#10b981" : "#d1d5db", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {saved ? "✅ 저장됨" : "💾 저장하기"}
            </button>
            <button onClick={() => { if (navigator.share) { navigator.share({ title: "합주 일정", url: window.location.href }); } else { navigator.clipboard.writeText(window.location.href); alert("링크가 복사되었습니다."); } }} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#3b82f6,#818cf8)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              🔗 공유하기
            </button>
          </div>
        </div>
      </div>

      {id === "local" && (
        <div className="no-print" style={{ marginTop: 16, padding: "12px 16px", background: "rgba(96,165,250,0.08)", border: "1px solid rgba(96,165,250,0.2)", borderRadius: 12, maxWidth: 400, width: "100%", fontSize: 11, color: "#9ca3af", lineHeight: 1.6 }}>
          ✏️ <strong style={{ color: "#60a5fa" }}>로컬 편집 모드</strong><br />
          <code style={{ color: "#93c5fd" }}>src/app/share/shareData.ts</code> 파일의 <code style={{ color: "#93c5fd" }}>REHEARSAL_DATA</code> 수정 후 저장하면 자동 반영됩니다.
        </div>
      )}
      <div className="no-print" style={{ marginTop: 12, fontSize: 11, color: "#3f3f46", textAlign: "center" }}>
        🎵 GigSafe — 이 페이지는 오프라인에서도 저장·확인 가능합니다
      </div>
    </div>
  );
}

export default function ShareRehearsalPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#60a5fa" }}>Loading...</div>}>
      <ShareRehearsalContent />
    </Suspense>
  );
}
