"use client";

import { useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { GIG_DATA } from "../../shareData";

/* ── 타입 ── */
type GigStatus = "confirmed" | "pending" | "completed" | "cancelled";

interface GigData {
  title: string; date: string; startTime: string; endTime: string;
  setCount: string; venue: string; venueAddress: string;
  status: GigStatus; notes: string; organizer: string;
}

/* ── URL 데이터 디코딩 ── */
function decode<T>(encoded: string): T | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(encoded)))) as T; }
  catch { return null; }
}

const STATUS_MAP: Record<GigStatus, { label: string; color: string; bg: string }> = {
  confirmed: { label: "확정",   color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  pending:   { label: "대기중", color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  completed: { label: "완료",   color: "#60a5fa", bg: "rgba(96,165,250,0.15)" },
  cancelled: { label: "취소됨", color: "#6b7280", bg: "rgba(107,114,128,0.15)" },
};

function ShareGigContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  /* 데이터 우선순위: local 파일 > URL ?d= 파라미터 */
  const id = params?.id as string;
  const encoded = searchParams.get("d");
  const gig: GigData =
    id === "local"   ? GIG_DATA :
    encoded          ? (decode<GigData>(encoded) ?? GIG_DATA) :
                       GIG_DATA;

  const status = STATUS_MAP[gig.status ?? "confirmed"];
  const [saved, setSaved] = useState(false);

  function handleSave() { window.print(); setSaved(true); setTimeout(() => setSaved(false), 2000); }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px 16px 40px" }}>
      <div className="print-card" style={{ width: "100%", maxWidth: 400, background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, overflow: "hidden", boxShadow: "0 32px 64px rgba(0,0,0,0.6)" }}>
        <div style={{ height: 4, background: "linear-gradient(90deg,#f59e0b,#fbbf24,#f97316)" }} />
        <div style={{ padding: "24px 24px 28px" }}>

          {/* 헤더 */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 16 }}>🎵</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#f59e0b" }}>GigSafe</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 99, background: status.bg, color: status.color, border: `1px solid ${status.color}40` }}>
              {status.label}
            </span>
          </div>

          {/* 공연명 */}
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: 20, letterSpacing: "-0.5px" }}>{gig.title}</h1>

          {/* 날짜 */}
          <div style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 14, padding: "16px 18px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>📅 공연 일시</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#fbbf24", marginBottom: 2 }}>{gig.date}</div>
            <div style={{ fontSize: 14, color: "#d1d5db" }}>
              {gig.startTime} ~ {gig.endTime}
              {gig.setCount && <span style={{ fontSize: 12, color: "#6b7280" }}>&nbsp;({gig.setCount}세트)</span>}
            </div>
          </div>

          {/* 장소 */}
          <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "14px 18px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>📍 장소</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{gig.venue}</div>
            {gig.venueAddress && <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{gig.venueAddress}</div>}
          </div>

          {/* 안내 사항 */}
          {gig.notes && (
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "14px 18px", marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>💬 안내 사항</div>
              <div style={{ fontSize: 12, color: "#d1d5db", lineHeight: 1.7, whiteSpace: "pre-line" }}>{gig.notes}</div>
            </div>
          )}

          {gig.organizer && <div style={{ fontSize: 11, color: "#52525b", textAlign: "center", marginBottom: 18 }}>주최: {gig.organizer}</div>}

          {/* 액션 버튼 */}
          <div className="no-print" style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSave} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", color: saved ? "#10b981" : "#d1d5db", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {saved ? "✅ 저장됨" : "💾 저장하기"}
            </button>
            <button onClick={() => { if (navigator.share) { navigator.share({ title: gig.title, url: window.location.href }); } else { navigator.clipboard.writeText(window.location.href); alert("링크가 복사되었습니다."); } }} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#f59e0b,#f97316)", color: "#000", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              🔗 공유하기
            </button>
          </div>
        </div>
      </div>

      {/* 로컬 편집 안내 (local ID일 때만 표시) */}
      {id === "local" && (
        <div className="no-print" style={{ marginTop: 16, padding: "12px 16px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, maxWidth: 400, width: "100%", fontSize: 11, color: "#9ca3af", lineHeight: 1.6 }}>
          ✏️ <strong style={{ color: "#f59e0b" }}>로컬 편집 모드</strong><br />
          <code style={{ color: "#fbbf24" }}>src/app/share/shareData.ts</code> 파일의 <code style={{ color: "#fbbf24" }}>GIG_DATA</code> 수정 후 저장하면 자동 반영됩니다.
        </div>
      )}

      <div className="no-print" style={{ marginTop: 12, fontSize: 11, color: "#3f3f46", textAlign: "center" }}>
        🎵 GigSafe — 이 페이지는 오프라인에서도 저장·확인 가능합니다
      </div>
    </div>
  );
}

export default function ShareGigPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b" }}>Loading...</div>}>
      <ShareGigContent />
    </Suspense>
  );
}
