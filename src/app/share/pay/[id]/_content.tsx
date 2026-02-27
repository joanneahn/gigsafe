"use client";

import { useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { PAY_DATA } from "../../shareData";

type PayStatus = "pending" | "paid" | "overdue";

interface PayData {
  musicianName: string; instrument: string; role: string;
  gigTitle: string; gigDate: string; venue: string;
  startTime: string; endTime: string;
  grossPay: string; taxRate: "3.3" | "8.8" | "0";
  paymentStatus: PayStatus;
  paymentDueDate: string; bankName: string; accountLast4: string;
}

function decode<T>(encoded: string): T | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(encoded)))) as T; }
  catch { return null; }
}


const PAY_STATUS_MAP: Record<PayStatus, { label: string; color: string; bg: string; icon: string }> = {
  paid:    { label: "입금 완료", color: "#10b981", bg: "rgba(16,185,129,0.15)", icon: "✅" },
  pending: { label: "입금 대기", color: "#f59e0b", bg: "rgba(245,158,11,0.15)", icon: "⏳" },
  overdue: { label: "입금 지연", color: "#ef4444", bg: "rgba(239,68,68,0.15)", icon: "⚠️" },
};

function fmtKRW(n: number) { return n.toLocaleString("ko-KR"); }

function SharePayContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const id = params?.id as string;
  const encoded = searchParams.get("d");
  const pay: PayData =
    id === "local" ? PAY_DATA :
    encoded        ? (decode<PayData>(encoded) ?? PAY_DATA) :
                     PAY_DATA;

  const gross = parseFloat(pay.grossPay) || 0;
  const rate = parseFloat(pay.taxRate) / 100;
  const taxAmt = Math.round(gross * rate);
  const netPay = gross - taxAmt;
  const status = PAY_STATUS_MAP[pay.paymentStatus ?? "pending"];

  const [saved, setSaved] = useState(false);
  function handleSave() { window.print(); setSaved(true); setTimeout(() => setSaved(false), 2000); }

  const barColor = pay.paymentStatus === "paid"
    ? "linear-gradient(90deg,#10b981,#34d399)"
    : pay.paymentStatus === "overdue"
    ? "linear-gradient(90deg,#ef4444,#f97316)"
    : "linear-gradient(90deg,#f59e0b,#fbbf24)";

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px 16px 40px" }}>
      <div className="print-card" style={{ width: "100%", maxWidth: 400, background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, overflow: "hidden", boxShadow: "0 32px 64px rgba(0,0,0,0.6)" }}>
        <div style={{ height: 4, background: barColor }} />
        <div style={{ padding: "24px 24px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>💰</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#f59e0b" }}>GigSafe · 나의 정산 내역</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 99, background: status.bg, color: status.color, border: `1px solid ${status.color}40` }}>
              {status.icon} {status.label}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "14px 16px", marginBottom: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(245,158,11,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
              {pay.instrument?.split(" ")[0] || "🎵"}
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>{pay.musicianName || "(이름)"}</div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 1 }}>
                {pay.instrument?.split(" ").slice(1).join(" ") || "악기 미입력"}
                {pay.role && <span style={{ marginLeft: 6, fontSize: 10, color: "#f59e0b", background: "rgba(245,158,11,0.15)", padding: "1px 6px", borderRadius: 99 }}>{pay.role}</span>}
              </div>
            </div>
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "14px 16px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 6 }}>공연 정보</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#e5e7eb", marginBottom: 4 }}>{pay.gigTitle || "(공연명)"}</div>
            <div style={{ fontSize: 12, color: "#71717a" }}>{pay.gigDate}{pay.startTime ? ` · ${pay.startTime}~${pay.endTime}` : ""}</div>
            {pay.venue && <div style={{ fontSize: 12, color: "#71717a", marginTop: 1 }}>📍 {pay.venue}</div>}
          </div>

          <div style={{ background: pay.paymentStatus === "paid" ? "rgba(16,185,129,0.08)" : "rgba(245,158,11,0.08)", border: `1px solid ${pay.paymentStatus === "paid" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)"}`, borderRadius: 16, padding: "20px 18px", marginBottom: 14 }}>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>최종 실수령액</div>
              <div style={{ fontSize: 32, fontWeight: 900, color: pay.paymentStatus === "paid" ? "#10b981" : "#fbbf24", letterSpacing: "-1px" }}>
                ₩{fmtKRW(netPay)}
              </div>
            </div>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "#9ca3af" }}>계약 페이</span>
                <span style={{ fontSize: 12, color: "#d1d5db", fontWeight: 600 }}>₩{fmtKRW(gross)}</span>
              </div>
              {taxAmt > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "#9ca3af" }}>원천징수 ({pay.taxRate}%)</span>
                  <span style={{ fontSize: 12, color: "#ef4444" }}>−₩{fmtKRW(taxAmt)}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed rgba(255,255,255,0.1)", paddingTop: 6, marginTop: 2 }}>
                <span style={{ fontSize: 13, color: "#e5e7eb", fontWeight: 600 }}>실수령</span>
                <span style={{ fontSize: 14, color: pay.paymentStatus === "paid" ? "#10b981" : "#fbbf24", fontWeight: 800 }}>₩{fmtKRW(netPay)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 3 }}>입금 예정일</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>{pay.paymentDueDate || "—"}</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 3 }}>입금 계좌</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>{pay.bankName ? `${pay.bankName} ***${pay.accountLast4}` : "—"}</div>
            </div>
          </div>

          <div style={{ fontSize: 11, color: "#52525b", textAlign: "center", marginBottom: 18, padding: "8px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 8 }}>
            🔒 이 정보는 본인만 확인 가능한 개인 링크입니다
          </div>

          <div className="no-print" style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSave} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", color: saved ? "#10b981" : "#d1d5db", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {saved ? "✅ 저장됨" : "💾 저장하기"}
            </button>
            <button style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#f59e0b,#f97316)", color: "#000", fontSize: 13, fontWeight: 700, cursor: "not-allowed", opacity: 0.5 }} disabled title="본인 링크는 타인과 공유하지 마세요">
              🔒 개인 전용
            </button>
          </div>
        </div>
      </div>
      {id === "local" && (
        <div className="no-print" style={{ marginTop: 16, padding: "12px 16px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, maxWidth: 400, width: "100%", fontSize: 11, color: "#9ca3af", lineHeight: 1.6 }}>
          ✏️ <strong style={{ color: "#f59e0b" }}>로컬 편집 모드</strong><br />
          <code style={{ color: "#fbbf24" }}>src/app/share/shareData.ts</code> 파일의 <code style={{ color: "#fbbf24" }}>PAY_DATA</code> 수정 후 저장하면 자동 반영됩니다.
        </div>
      )}
      <div className="no-print" style={{ marginTop: 12, fontSize: 11, color: "#3f3f46", textAlign: "center" }}>
        🎵 GigSafe — 개인 정산 내역은 본인만 확인 가능합니다
      </div>
    </div>
  );
}

export default function SharePayPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b", fontSize: 14 }}>Loading...</div>}>
      <SharePayContent />
    </Suspense>
  );
}
