"use client";

import { useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { CONTRACT_DATA } from "../../shareData";

interface ContractData {
  contractId: string; gigTitle: string; gigDate: string;
  startTime: string; endTime: string; setCount: string;
  venue: string; venueAddress: string;
  musicianName: string; instrument: string; role: string;
  organizerName: string; organizerContact: string;
  grossPay: string; taxRate: "3.3" | "8.8" | "0";
  paymentDueDate: string; freeCancelDays: string; penaltyRate: string; notes: string;
}

function decode<T>(encoded: string): T | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(encoded)))) as T; }
  catch { return null; }
}

function fmtKRW(n: number) { return n.toLocaleString("ko-KR"); }


function ShareContractContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const id = params?.id as string;
  const encoded = searchParams.get("d");
  const c: ContractData =
    id === "local" ? CONTRACT_DATA :
    encoded        ? (decode<ContractData>(encoded) ?? CONTRACT_DATA) :
                     CONTRACT_DATA;

  const gross = parseFloat(c.grossPay) || 0;
  const rate = parseFloat(c.taxRate) / 100;
  const taxAmt = Math.round(gross * rate);
  const netPay = gross - taxAmt;

  const [musicianSigned, setMusicianSigned] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() { window.print(); setSaved(true); setTimeout(() => setSaved(false), 2000); }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 16px 48px" }}>
      <div className="print-card" style={{ width: "100%", maxWidth: 400, background: "#fafafa", border: "1px solid #e5e7eb", borderRadius: 20, overflow: "hidden", boxShadow: "0 32px 64px rgba(0,0,0,0.5)", color: "#111827" }}>
        <div style={{ background: "#111827", padding: "20px 24px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ fontSize: 16 }}>🎵</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: "#f59e0b" }}>GigSafe</span>
            </div>
            <span style={{ fontSize: 10, color: "#52525b" }}>No. {c.contractId}</span>
          </div>
          <h1 style={{ fontSize: 19, fontWeight: 900, color: "#ffffff", margin: 0, letterSpacing: "-0.5px" }}>공 연 계 약 서</h1>
          <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>발행일: {new Date().toLocaleDateString("ko-KR")}</div>
        </div>

        <div style={{ padding: "22px 24px 26px" }}>
          <ContractSection title="공연 정보" icon="🎵">
            <CRow label="공연명" value={c.gigTitle || "—"} bold />
            <CRow label="일시" value={c.gigDate ? `${c.gigDate} ${c.startTime}~${c.endTime}${c.setCount ? ` (${c.setCount}세트)` : ""}` : "—"} />
            <CRow label="장소" value={c.venue || "—"} />
            {c.venueAddress && <CRow label="주소" value={c.venueAddress} small />}
          </ContractSection>
          <CDivider />

          <ContractSection title="연주자" icon="🎤">
            <CRow label="성명" value={c.musicianName || "—"} bold />
            <CRow label="파트" value={c.instrument ? `${c.instrument}${c.role ? ` (${c.role})` : ""}` : "—"} />
          </ContractSection>
          <CDivider />

          <ContractSection title="주최 / 기획" icon="📋">
            <CRow label="기획사" value={c.organizerName || "—"} bold />
            {c.organizerContact && <CRow label="연락처" value={c.organizerContact} />}
          </ContractSection>
          <CDivider />

          <ContractSection title="정산 내역" icon="💰">
            <div style={{ background: "rgba(245,158,11,0.08)", border: "1.5px solid rgba(245,158,11,0.25)", borderRadius: 12, padding: "14px 16px", marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <span style={{ fontSize: 12, color: "#6b7280" }}>계약 페이</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>₩{fmtKRW(gross)}</span>
              </div>
              {taxAmt > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>원천징수 ({c.taxRate}%)</span>
                  <span style={{ fontSize: 12, color: "#ef4444" }}>−₩{fmtKRW(taxAmt)}</span>
                </div>
              )}
              <div style={{ borderTop: "1.5px dashed #d1d5db", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>실수령액</span>
                <span style={{ fontSize: 20, fontWeight: 900, color: "#d97706" }}>₩{fmtKRW(netPay)}</span>
              </div>
            </div>
            {c.paymentDueDate && <CRow label="입금 예정" value={c.paymentDueDate} />}
          </ContractSection>
          <CDivider />

          <ContractSection title="취소 정책" icon="📌">
            <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, padding: "10px 13px", fontSize: 12, color: "#78350f", lineHeight: 1.6 }}>
              공연 <strong>{c.freeCancelDays || 7}일 전</strong>까지 무료 취소 가능<br />
              이후 취소 시 계약 페이의 <strong>{c.penaltyRate || 30}%</strong> 위약금 발생
            </div>
          </ContractSection>

          {c.notes && (
            <>
              <CDivider />
              <ContractSection title="안내 사항" icon="💬">
                <div style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7 }}>{c.notes}</div>
              </ContractSection>
            </>
          )}

          <CDivider />
          <div style={{ background: "#f3f4f6", borderRadius: 10, padding: "12px 14px", fontSize: 11, color: "#6b7280", lineHeight: 1.6, marginBottom: 20 }}>
            본 계약서는 GigSafe 플랫폼을 통해 발행된 공연 계약서로, 양 당사자 전자 서명 시 법적 효력이 발생합니다.
          </div>

          {/* 서명란 */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 12, fontWeight: 600 }}>전자 서명</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ border: `2px solid ${musicianSigned ? "#10b981" : "#e5e7eb"}`, borderRadius: 12, padding: "14px 16px", background: musicianSigned ? "#f0fdf4" : "#fff", transition: "all 0.25s" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}>연주자 서명</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{c.musicianName || "(연주자)"} ({c.instrument || "악기"})</div>
                  </div>
                  {musicianSigned ? (
                    <div style={{ fontSize: 11, color: "#10b981", fontWeight: 700 }}>✅ 서명 완료</div>
                  ) : (
                    <button onClick={() => setMusicianSigned(true)} className="no-print" style={{ padding: "8px 14px", borderRadius: 9, border: "none", background: "linear-gradient(135deg,#f59e0b,#f97316)", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                      서명하기
                    </button>
                  )}
                </div>
                {musicianSigned && <div style={{ marginTop: 8, fontSize: 10, color: "#6b7280" }}>서명일시: {new Date().toLocaleDateString("ko-KR")}</div>}
              </div>

              <div style={{ border: "2px solid #d1fae5", borderRadius: 12, padding: "14px 16px", background: "#f0fdf4" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}>기획자 서명</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{c.organizerName || "(기획사)"}</div>
                  </div>
                  <div style={{ fontSize: 11, color: "#10b981", fontWeight: 700 }}>✅ 서명 완료</div>
                </div>
              </div>
            </div>
            {!musicianSigned && <div className="no-print" style={{ marginTop: 10, fontSize: 11, color: "#9ca3af", textAlign: "center" }}>위 내용을 확인하고 &apos;서명하기&apos; 버튼을 눌러 동의해주세요</div>}
          </div>

          <div className="no-print" style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSave} style={{ flex: 1, padding: "13px", borderRadius: 12, border: "1.5px solid #e5e7eb", background: "#f9fafb", color: saved ? "#10b981" : "#374151", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {saved ? "✅ 저장됨" : "💾 PDF 저장"}
            </button>
            <button onClick={() => { if (navigator.share) { navigator.share({ title: "공연 계약서", url: window.location.href }); } else { navigator.clipboard.writeText(window.location.href); alert("계약서 링크가 복사되었습니다."); } }} style={{ flex: 1, padding: "13px", borderRadius: 12, border: "none", background: "#111827", color: "#f59e0b", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              🔗 링크 공유
            </button>
          </div>
        </div>
      </div>
      {id === "local" && (
        <div className="no-print" style={{ marginTop: 16, padding: "12px 16px", background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)", borderRadius: 12, maxWidth: 400, width: "100%", fontSize: 11, color: "#9ca3af", lineHeight: 1.6 }}>
          ✏️ <strong style={{ color: "#f97316" }}>로컬 편집 모드</strong><br />
          <code style={{ color: "#fb923c" }}>src/app/share/shareData.ts</code> 파일의 <code style={{ color: "#fb923c" }}>CONTRACT_DATA</code> 수정 후 저장하면 자동 반영됩니다.
        </div>
      )}
      <div className="no-print" style={{ marginTop: 12, fontSize: 11, color: "#3f3f46", textAlign: "center", lineHeight: 1.6 }}>
        🎵 GigSafe — 이 계약서는 오프라인(PDF)으로 저장하여 보관할 수 있습니다
      </div>
    </div>
  );
}

function ContractSection({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase" as const, letterSpacing: "0.5px", marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
        <span>{icon}</span>{title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>{children}</div>
    </div>
  );
}

function CRow({ label, value, bold, small }: { label: string; value: string; bold?: boolean; small?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
      <span style={{ fontSize: 12, color: "#9ca3af", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: small ? 11 : 12, fontWeight: bold ? 700 : 500, color: bold ? "#111827" : "#374151", textAlign: "right" }}>{value}</span>
    </div>
  );
}

function CDivider() {
  return <div style={{ height: 1, background: "#f3f4f6", marginBottom: 16 }} />;
}

export default function ShareContractPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b", fontSize: 14 }}>Loading...</div>}>
      <ShareContractContent />
    </Suspense>
  );
}
