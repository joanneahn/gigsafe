"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/* ════════════════════════════════════════
   타입 정의
════════════════════════════════════════ */
type PageType = "gig" | "rehearsal" | "setlist" | "pay" | "contract";

interface GigData {
  title: string; date: string; startTime: string; endTime: string;
  setCount: string; venue: string; venueAddress: string;
  status: "confirmed" | "pending" | "completed" | "cancelled";
  notes: string; organizer: string;
}
interface RehearsalEntry {
  title: string; date: string; startTime: string; endTime: string;
  location: string; locationDetail: string; members: string; notes: string;
  status: "upcoming" | "completed";
}
interface RehearsalData { items: RehearsalEntry[] }
interface Song { title: string; artist: string; key: string; bpm: string; notes: string }
interface SetData {
  gigTitle: string; date: string; venue: string;
  sets: { setNumber: number; songs: Song[] }[];
}
interface PayData {
  musicianName: string; instrument: string; role: string;
  gigTitle: string; gigDate: string; venue: string;
  startTime: string; endTime: string;
  grossPay: string; taxRate: "3.3" | "8.8" | "0";
  paymentStatus: "pending" | "paid" | "overdue";
  paymentDueDate: string; bankName: string; accountLast4: string;
}
interface ContractData {
  contractId: string; gigTitle: string; gigDate: string;
  startTime: string; endTime: string; setCount: string;
  venue: string; venueAddress: string;
  musicianName: string; instrument: string; role: string;
  organizerName: string; organizerContact: string;
  grossPay: string; taxRate: "3.3" | "8.8" | "0";
  paymentDueDate: string; freeCancelDays: string; penaltyRate: string; notes: string;
}

/* ════════════════════════════════════════
   기본값
════════════════════════════════════════ */
const DEFAULT_GIG: GigData = {
  title: "", date: "", startTime: "", endTime: "", setCount: "2",
  venue: "", venueAddress: "", status: "confirmed", notes: "", organizer: "",
};
const DEFAULT_REHEARSAL: RehearsalData = {
  items: [{
    title: "", date: "", startTime: "", endTime: "",
    location: "", locationDetail: "", members: "", notes: "", status: "upcoming",
  }],
};
const DEFAULT_SETLIST: SetData = {
  gigTitle: "", date: "", venue: "",
  sets: [{ setNumber: 1, songs: [{ title: "", artist: "", key: "", bpm: "", notes: "" }] }],
};
const DEFAULT_PAY: PayData = {
  musicianName: "", instrument: "", role: "",
  gigTitle: "", gigDate: "", venue: "", startTime: "", endTime: "",
  grossPay: "", taxRate: "3.3", paymentStatus: "pending",
  paymentDueDate: "", bankName: "", accountLast4: "",
};
const DEFAULT_CONTRACT: ContractData = {
  contractId: `GS-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
  gigTitle: "", gigDate: "", startTime: "", endTime: "", setCount: "2",
  venue: "", venueAddress: "",
  musicianName: "", instrument: "", role: "",
  organizerName: "", organizerContact: "",
  grossPay: "", taxRate: "3.3", paymentDueDate: "",
  freeCancelDays: "7", penaltyRate: "30", notes: "",
};

/* ════════════════════════════════════════
   유틸
════════════════════════════════════════ */
function encode(data: unknown): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function fmtKRW(n: number) { return n.toLocaleString("ko-KR"); }

/* ════════════════════════════════════════
   공통 스타일
════════════════════════════════════════ */
const inputStyle: React.CSSProperties = {
  width: "100%", background: "#27272a", border: "1px solid #3f3f46",
  borderRadius: 10, padding: "10px 12px", fontSize: 13, color: "#f4f4f5",
  outline: "none", boxSizing: "border-box",
};
const labelStyle: React.CSSProperties = {
  fontSize: 11, color: "#71717a", marginBottom: 5, display: "block", fontWeight: 600,
};
const sectionTitleStyle: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: "#52525b", textTransform: "uppercase" as const,
  letterSpacing: "0.5px", marginBottom: 10, paddingBottom: 6,
  borderBottom: "1px solid #27272a",
};
function Row({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>{children}</div>;
}
function Field({ label, children, style }: { label: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ flex: 1, ...style }}>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}
function Input({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input style={inputStyle} {...props} />;
}
function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select style={{ ...inputStyle, cursor: "pointer" }} {...props}>
      {children}
    </select>
  );
}
function Textarea({ ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea style={{ ...inputStyle, resize: "none", height: 72 }} {...props} />;
}

/* ════════════════════════════════════════
   폼 컴포넌트
════════════════════════════════════════ */
function GigForm({ data, set }: { data: GigData; set: (d: GigData) => void }) {
  const u = (k: keyof GigData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    set({ ...data, [k]: e.target.value });
  return (
    <div>
      <p style={sectionTitleStyle}>🎵 공연 정보</p>
      <div style={{ marginBottom: 10 }}>
        <Field label="공연명 *"><Input value={data.title} onChange={u("title")} placeholder="예: 금요 재즈 나이트" /></Field>
      </div>
      <Row>
        <Field label="날짜 *"><Input value={data.date} onChange={u("date")} placeholder="2026.03.01" /></Field>
        <Field label="세트 수"><Input value={data.setCount} onChange={u("setCount")} placeholder="2" /></Field>
      </Row>
      <Row>
        <Field label="시작 시간 *"><Input value={data.startTime} onChange={u("startTime")} placeholder="20:00" /></Field>
        <Field label="종료 시간"><Input value={data.endTime} onChange={u("endTime")} placeholder="22:00" /></Field>
      </Row>
      <p style={{ ...sectionTitleStyle, marginTop: 14 }}>📍 장소</p>
      <div style={{ marginBottom: 10 }}>
        <Field label="장소명 *"><Input value={data.venue} onChange={u("venue")} placeholder="블루노트 서울" /></Field>
      </div>
      <div style={{ marginBottom: 10 }}>
        <Field label="주소"><Input value={data.venueAddress} onChange={u("venueAddress")} placeholder="서울 마포구 서교동" /></Field>
      </div>
      <p style={{ ...sectionTitleStyle, marginTop: 14 }}>⚙️ 상태 & 기타</p>
      <Row>
        <Field label="상태">
          <Select value={data.status} onChange={u("status")}>
            <option value="confirmed">✅ 확정</option>
            <option value="pending">⏳ 대기중</option>
            <option value="completed">🔵 완료</option>
            <option value="cancelled">❌ 취소</option>
          </Select>
        </Field>
        <Field label="주최/기획">
          <Input value={data.organizer} onChange={u("organizer")} placeholder="기획사명" />
        </Field>
      </Row>
      <div style={{ marginBottom: 10 }}>
        <Field label="안내사항"><Textarea value={data.notes} onChange={u("notes")} placeholder="드레스코드, 리허설 시간, 주차 안내 등..." /></Field>
      </div>
    </div>
  );
}

function RehearsalForm({ data, set }: { data: RehearsalData; set: (d: RehearsalData) => void }) {
  function updItem(i: number, k: keyof RehearsalEntry, v: string) {
    const items = data.items.map((it, idx) => idx === i ? { ...it, [k]: v } : it);
    set({ items });
  }
  function addItem() {
    set({ items: [...data.items, { title: "", date: "", startTime: "", endTime: "", location: "", locationDetail: "", members: "", notes: "", status: "upcoming" }] });
  }
  function removeItem(i: number) {
    set({ items: data.items.filter((_, idx) => idx !== i) });
  }
  return (
    <div>
      {data.items.map((item, i) => (
        <div key={i} style={{ marginBottom: 20, padding: "14px", background: "#1c1c1f", borderRadius: 12, border: "1px solid #27272a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#a1a1aa" }}>합주 {i + 1}</span>
            {data.items.length > 1 && (
              <button onClick={() => removeItem(i)} style={{ background: "none", border: "none", color: "#52525b", cursor: "pointer", fontSize: 12 }}>삭제</button>
            )}
          </div>
          <Row>
            <Field label="상태">
              <Select value={item.status} onChange={e => updItem(i, "status", e.target.value)}>
                <option value="upcoming">📅 예정</option>
                <option value="completed">✅ 완료</option>
              </Select>
            </Field>
          </Row>
          <div style={{ marginBottom: 10 }}>
            <Field label="제목 *"><Input value={item.title} onChange={e => updItem(i, "title", e.target.value)} placeholder="예: 3월 정기 합주" /></Field>
          </div>
          <Row>
            <Field label="날짜 *"><Input value={item.date} onChange={e => updItem(i, "date", e.target.value)} placeholder="2026.03.06" /></Field>
            <Field label="시작"><Input value={item.startTime} onChange={e => updItem(i, "startTime", e.target.value)} placeholder="14:00" /></Field>
            <Field label="종료"><Input value={item.endTime} onChange={e => updItem(i, "endTime", e.target.value)} placeholder="17:00" /></Field>
          </Row>
          <div style={{ marginBottom: 10 }}>
            <Field label="장소 *"><Input value={item.location} onChange={e => updItem(i, "location", e.target.value)} placeholder="홍대 스튜디오A" /></Field>
          </div>
          <div style={{ marginBottom: 10 }}>
            <Field label="상세 주소"><Input value={item.locationDetail} onChange={e => updItem(i, "locationDetail", e.target.value)} placeholder="서울 마포구 홍익동 3층" /></Field>
          </div>
          <div style={{ marginBottom: 10 }}>
            <Field label="참여 멤버 (쉼표 구분)"><Input value={item.members} onChange={e => updItem(i, "members", e.target.value)} placeholder="🎹 조현진, 🎸 김재즈, 🥁 박비트" /></Field>
          </div>
          <div>
            <Field label="메모"><Textarea value={item.notes} onChange={e => updItem(i, "notes", e.target.value)} placeholder="준비물, 곡목, 주차 안내..." /></Field>
          </div>
        </div>
      ))}
      <button onClick={addItem} style={{ width: "100%", padding: "10px", borderRadius: 10, border: "1px dashed #3f3f46", background: "transparent", color: "#60a5fa", fontSize: 13, cursor: "pointer" }}>
        + 합주 일정 추가
      </button>
    </div>
  );
}

function SetlistForm({ data, set }: { data: SetData; set: (d: SetData) => void }) {
  function updHeader(k: keyof Pick<SetData, "gigTitle" | "date" | "venue">, v: string) {
    set({ ...data, [k]: v });
  }
  function updSong(si: number, ci: number, k: keyof Song, v: string) {
    const sets = data.sets.map((s, sIdx) => sIdx !== si ? s : {
      ...s, songs: s.songs.map((song, cIdx) => cIdx !== ci ? song : { ...song, [k]: v }),
    });
    set({ ...data, sets });
  }
  function addSong(si: number) {
    const sets = data.sets.map((s, sIdx) => sIdx !== si ? s : { ...s, songs: [...s.songs, { title: "", artist: "", key: "", bpm: "", notes: "" }] });
    set({ ...data, sets });
  }
  function removeSong(si: number, ci: number) {
    const sets = data.sets.map((s, sIdx) => sIdx !== si ? s : { ...s, songs: s.songs.filter((_, cIdx) => cIdx !== ci) });
    set({ ...data, sets });
  }
  function addSet() {
    set({ ...data, sets: [...data.sets, { setNumber: data.sets.length + 1, songs: [{ title: "", artist: "", key: "", bpm: "", notes: "" }] }] });
  }
  return (
    <div>
      <p style={sectionTitleStyle}>🎵 공연 정보</p>
      <div style={{ marginBottom: 10 }}><Field label="공연명"><Input value={data.gigTitle} onChange={e => updHeader("gigTitle", e.target.value)} placeholder="금요 재즈 나이트" /></Field></div>
      <Row>
        <Field label="날짜"><Input value={data.date} onChange={e => updHeader("date", e.target.value)} placeholder="2026.03.01" /></Field>
        <Field label="장소"><Input value={data.venue} onChange={e => updHeader("venue", e.target.value)} placeholder="블루노트 서울" /></Field>
      </Row>
      {data.sets.map((s, si) => (
        <div key={si} style={{ marginTop: 16 }}>
          <p style={sectionTitleStyle}>🎼 {s.setNumber}세트 곡 목록</p>
          {s.songs.map((song, ci) => (
            <div key={ci} style={{ marginBottom: 10, padding: "12px", background: "#1c1c1f", borderRadius: 10, border: "1px solid #27272a" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#a78bfa" }}>{ci + 1}번 곡</span>
                {s.songs.length > 1 && (
                  <button onClick={() => removeSong(si, ci)} style={{ background: "none", border: "none", color: "#52525b", cursor: "pointer", fontSize: 11 }}>삭제</button>
                )}
              </div>
              <Row>
                <Field label="곡명 *"><Input value={song.title} onChange={e => updSong(si, ci, "title", e.target.value)} placeholder="So What" /></Field>
                <Field label="아티스트"><Input value={song.artist} onChange={e => updSong(si, ci, "artist", e.target.value)} placeholder="Miles Davis" /></Field>
              </Row>
              <Row>
                <Field label="키"><Input value={song.key} onChange={e => updSong(si, ci, "key", e.target.value)} placeholder="D도리안" /></Field>
                <Field label="BPM"><Input value={song.bpm} onChange={e => updSong(si, ci, "bpm", e.target.value)} placeholder="136" /></Field>
              </Row>
              <Field label="메모"><Input value={song.notes} onChange={e => updSong(si, ci, "notes", e.target.value)} placeholder="솔로 순서: 피아노 → 기타" /></Field>
            </div>
          ))}
          <button onClick={() => addSong(si)} style={{ width: "100%", padding: "8px", borderRadius: 8, border: "1px dashed #3f3f46", background: "transparent", color: "#a78bfa", fontSize: 12, cursor: "pointer", marginBottom: 4 }}>
            + 곡 추가
          </button>
        </div>
      ))}
      <button onClick={addSet} style={{ width: "100%", padding: "10px", borderRadius: 10, border: "1px dashed #3f3f46", background: "transparent", color: "#a78bfa", fontSize: 13, cursor: "pointer", marginTop: 12 }}>
        + 세트 추가
      </button>
    </div>
  );
}

function PayForm({ data, set }: { data: PayData; set: (d: PayData) => void }) {
  const u = (k: keyof PayData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    set({ ...data, [k]: e.target.value });
  const gross = parseFloat(data.grossPay) || 0;
  const rate = parseFloat(data.taxRate) / 100;
  const taxAmt = Math.round(gross * rate);
  const netAmt = gross - taxAmt;
  return (
    <div>
      <p style={sectionTitleStyle}>🎤 연주자 정보</p>
      <Row>
        <Field label="이름 *"><Input value={data.musicianName} onChange={u("musicianName")} placeholder="조현진" /></Field>
        <Field label="악기 *"><Input value={data.instrument} onChange={u("instrument")} placeholder="🎹 피아노" /></Field>
      </Row>
      <div style={{ marginBottom: 14 }}>
        <Field label="역할"><Input value={data.role} onChange={u("role")} placeholder="리더 (선택)" /></Field>
      </div>
      <p style={sectionTitleStyle}>🎵 공연 정보</p>
      <div style={{ marginBottom: 10 }}><Field label="공연명"><Input value={data.gigTitle} onChange={u("gigTitle")} placeholder="금요 재즈 나이트" /></Field></div>
      <Row>
        <Field label="날짜"><Input value={data.gigDate} onChange={u("gigDate")} placeholder="2026.03.01 (토)" /></Field>
        <Field label="장소"><Input value={data.venue} onChange={u("venue")} placeholder="블루노트 서울" /></Field>
      </Row>
      <Row>
        <Field label="시작"><Input value={data.startTime} onChange={u("startTime")} placeholder="20:00" /></Field>
        <Field label="종료"><Input value={data.endTime} onChange={u("endTime")} placeholder="22:00" /></Field>
      </Row>
      <p style={{ ...sectionTitleStyle, marginTop: 14 }}>💰 정산</p>
      <Row>
        <Field label="계약 페이 (원) *"><Input type="number" value={data.grossPay} onChange={u("grossPay")} placeholder="500000" /></Field>
        <Field label="세금">
          <Select value={data.taxRate} onChange={u("taxRate")}>
            <option value="3.3">3.3% 원천징수</option>
            <option value="8.8">8.8% 원천징수</option>
            <option value="0">세금 없음</option>
          </Select>
        </Field>
      </Row>
      {gross > 0 && (
        <div style={{ padding: "10px 14px", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 10, marginBottom: 10, fontSize: 12, color: "#34d399" }}>
          실수령: ₩{fmtKRW(netAmt)} (세금 −₩{fmtKRW(taxAmt)})
        </div>
      )}
      <Row>
        <Field label="입금 상태">
          <Select value={data.paymentStatus} onChange={u("paymentStatus")}>
            <option value="pending">⏳ 입금 대기</option>
            <option value="paid">✅ 입금 완료</option>
            <option value="overdue">⚠️ 입금 지연</option>
          </Select>
        </Field>
        <Field label="입금 예정일"><Input value={data.paymentDueDate} onChange={u("paymentDueDate")} placeholder="2026.03.01" /></Field>
      </Row>
      <Row>
        <Field label="은행명"><Input value={data.bankName} onChange={u("bankName")} placeholder="신한은행" /></Field>
        <Field label="계좌 끝 4자리"><Input value={data.accountLast4} onChange={u("accountLast4")} placeholder="7234" maxLength={4} /></Field>
      </Row>
    </div>
  );
}

function ContractForm({ data, set }: { data: ContractData; set: (d: ContractData) => void }) {
  const u = (k: keyof ContractData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    set({ ...data, [k]: e.target.value });
  const gross = parseFloat(data.grossPay) || 0;
  const rate = parseFloat(data.taxRate) / 100;
  const taxAmt = Math.round(gross * rate);
  const netAmt = gross - taxAmt;
  return (
    <div>
      <p style={sectionTitleStyle}>🎵 공연 정보</p>
      <div style={{ marginBottom: 10 }}><Field label="공연명 *"><Input value={data.gigTitle} onChange={u("gigTitle")} placeholder="금요 재즈 나이트" /></Field></div>
      <Row>
        <Field label="날짜 *"><Input value={data.gigDate} onChange={u("gigDate")} placeholder="2026.03.01" /></Field>
        <Field label="세트 수"><Input value={data.setCount} onChange={u("setCount")} placeholder="2" /></Field>
      </Row>
      <Row>
        <Field label="시작"><Input value={data.startTime} onChange={u("startTime")} placeholder="20:00" /></Field>
        <Field label="종료"><Input value={data.endTime} onChange={u("endTime")} placeholder="22:00" /></Field>
      </Row>
      <div style={{ marginBottom: 10 }}><Field label="장소명 *"><Input value={data.venue} onChange={u("venue")} placeholder="블루노트 서울" /></Field></div>
      <div style={{ marginBottom: 14 }}><Field label="주소"><Input value={data.venueAddress} onChange={u("venueAddress")} placeholder="서울 마포구 서교동 123" /></Field></div>
      <p style={sectionTitleStyle}>🎤 연주자</p>
      <Row>
        <Field label="이름 *"><Input value={data.musicianName} onChange={u("musicianName")} placeholder="조현진" /></Field>
        <Field label="악기 *"><Input value={data.instrument} onChange={u("instrument")} placeholder="피아노" /></Field>
      </Row>
      <div style={{ marginBottom: 14 }}><Field label="역할"><Input value={data.role} onChange={u("role")} placeholder="리더 (선택)" /></Field></div>
      <p style={sectionTitleStyle}>📋 기획 / 주최</p>
      <Row>
        <Field label="기획사명 *"><Input value={data.organizerName} onChange={u("organizerName")} placeholder="GigSafe 기획" /></Field>
        <Field label="연락처"><Input value={data.organizerContact} onChange={u("organizerContact")} placeholder="010-1234-5678" /></Field>
      </Row>
      <p style={{ ...sectionTitleStyle, marginTop: 14 }}>💰 정산</p>
      <Row>
        <Field label="계약 페이 (원) *"><Input type="number" value={data.grossPay} onChange={u("grossPay")} placeholder="500000" /></Field>
        <Field label="세금">
          <Select value={data.taxRate} onChange={u("taxRate")}>
            <option value="3.3">3.3% 원천징수</option>
            <option value="8.8">8.8% 원천징수</option>
            <option value="0">없음</option>
          </Select>
        </Field>
      </Row>
      {gross > 0 && (
        <div style={{ padding: "10px 14px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 10, marginBottom: 10, fontSize: 12, color: "#fbbf24" }}>
          실수령: ₩{fmtKRW(netAmt)} (세금 −₩{fmtKRW(taxAmt)})
        </div>
      )}
      <div style={{ marginBottom: 14 }}><Field label="입금 예정일 *"><Input value={data.paymentDueDate} onChange={u("paymentDueDate")} placeholder="공연 당일 (2026.03.01)" /></Field></div>
      <p style={sectionTitleStyle}>📌 취소 정책</p>
      <Row>
        <Field label="무료취소 기간 (일)"><Input type="number" value={data.freeCancelDays} onChange={u("freeCancelDays")} placeholder="7" /></Field>
        <Field label="위약금 비율 (%)"><Input type="number" value={data.penaltyRate} onChange={u("penaltyRate")} placeholder="30" /></Field>
      </Row>
      <div style={{ marginBottom: 10 }}><Field label="안내사항"><Textarea value={data.notes} onChange={u("notes")} placeholder="드레스코드, 리허설, 기타 안내..." /></Field></div>
    </div>
  );
}

/* ════════════════════════════════════════
   미리보기 카드 (인라인 렌더링)
════════════════════════════════════════ */
const CARD_BASE: React.CSSProperties = {
  borderRadius: 18, overflow: "hidden", border: "1px solid rgba(255,255,255,0.07)",
  boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
};

function GigPreview({ d }: { d: GigData }) {
  const statusMap = { confirmed: { l: "확정", c: "#10b981" }, pending: { l: "대기중", c: "#f59e0b" }, completed: { l: "완료", c: "#60a5fa" }, cancelled: { l: "취소", c: "#6b7280" } };
  const st = statusMap[d.status];
  return (
    <div style={{ ...CARD_BASE, background: "#18181b" }}>
      <div style={{ height: 3, background: "linear-gradient(90deg,#f59e0b,#f97316)" }} />
      <div style={{ padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#f59e0b" }}>🎵 GigSafe</span>
          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: `${st.c}20`, color: st.c }}>{st.l}</span>
        </div>
        <div style={{ fontSize: 17, fontWeight: 800, color: "#fff", marginBottom: 12 }}>{d.title || "(공연명)"}</div>
        <div style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 10, padding: "12px 14px", marginBottom: 10 }}>
          <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 3 }}>📅 공연 일시</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fbbf24" }}>{d.date || "날짜 미입력"}</div>
          <div style={{ fontSize: 12, color: "#d1d5db" }}>{d.startTime || "--:--"} ~ {d.endTime || "--:--"}{d.setCount ? ` (${d.setCount}세트)` : ""}</div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "12px 14px" }}>
          <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 3 }}>📍 장소</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>{d.venue || "장소 미입력"}</div>
          {d.venueAddress && <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{d.venueAddress}</div>}
        </div>
        {d.notes && <div style={{ marginTop: 10, fontSize: 11, color: "#6b7280", lineHeight: 1.6, whiteSpace: "pre-line" }}>{d.notes}</div>}
      </div>
    </div>
  );
}

function RehearsalPreview({ d }: { d: RehearsalData }) {
  const upcoming = d.items.filter(i => i.status === "upcoming");
  const completed = d.items.filter(i => i.status === "completed");
  const [tab, setTab] = useState<"upcoming" | "completed">("upcoming");
  const items = tab === "upcoming" ? upcoming : completed;
  return (
    <div style={{ ...CARD_BASE, background: "#18181b" }}>
      <div style={{ height: 3, background: "linear-gradient(90deg,#3b82f6,#818cf8)" }} />
      <div style={{ padding: "18px 20px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#60a5fa", marginBottom: 12 }}>🥁 GigSafe · 합주 일정</div>
        <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: 3, gap: 3, marginBottom: 14 }}>
          {(["upcoming", "completed"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "7px 0", borderRadius: 8, border: "none", background: tab === t ? (t === "upcoming" ? "#3b82f6" : "rgba(255,255,255,0.1)") : "transparent", color: tab === t ? "#fff" : "#6b7280", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              {t === "upcoming" ? `📅 예정 (${upcoming.length})` : `✅ 완료 (${completed.length})`}
            </button>
          ))}
        </div>
        {items.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px 0", fontSize: 12, color: "#52525b" }}>해당 일정이 없습니다</div>
        ) : items.map((item, i) => (
          <div key={i} style={{ background: "rgba(59,130,246,0.07)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 12, padding: "12px 14px", marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 6 }}>{item.title || "(제목 미입력)"}</div>
            <div style={{ fontSize: 11, color: "#93c5fd" }}>{item.date} {item.startTime}{item.endTime ? `~${item.endTime}` : ""}</div>
            <div style={{ fontSize: 11, color: "#71717a", marginTop: 2 }}>📍 {item.location || "장소 미입력"}</div>
            {item.members && <div style={{ fontSize: 10, color: "#6b7280", marginTop: 4 }}>{item.members}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function SetlistPreview({ d }: { d: SetData }) {
  const [si, setSi] = useState(0);
  const curSet = d.sets[si];
  return (
    <div style={{ ...CARD_BASE, background: "#18181b" }}>
      <div style={{ height: 3, background: "linear-gradient(90deg,#8b5cf6,#ec4899)" }} />
      <div style={{ padding: "18px 20px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#a78bfa", marginBottom: 4 }}>🎼 GigSafe · 셋리스트</div>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", marginBottom: 2 }}>{d.gigTitle || "(공연명)"}</div>
        <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>{d.date} · {d.venue}</div>
        {d.sets.length > 1 && (
          <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: 3, gap: 3, marginBottom: 12 }}>
            {d.sets.map((s, i) => (
              <button key={i} onClick={() => setSi(i)} style={{ flex: 1, padding: "6px 0", borderRadius: 8, border: "none", background: si === i ? "linear-gradient(135deg,#8b5cf6,#a78bfa)" : "transparent", color: si === i ? "#fff" : "#6b7280", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                {s.setNumber}세트
              </button>
            ))}
          </div>
        )}
        {curSet?.songs.map((song, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: i < curSet.songs.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#a78bfa", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#f3f4f6" }}>{song.title || "(곡명)"}</div>
              <div style={{ fontSize: 10, color: "#6b7280" }}>{song.artist}{song.notes ? ` · ${song.notes}` : ""}</div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              {song.key && <div style={{ fontSize: 10, color: "#d1d5db", background: "rgba(255,255,255,0.06)", padding: "1px 6px", borderRadius: 5, marginBottom: 2 }}>{song.key}</div>}
              {song.bpm && <div style={{ fontSize: 10, color: "#52525b" }}>♩{song.bpm}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PayPreview({ d }: { d: PayData }) {
  const gross = parseFloat(d.grossPay) || 0;
  const rate = parseFloat(d.taxRate) / 100;
  const tax = Math.round(gross * rate);
  const net = gross - tax;
  const stMap = { paid: { l: "입금 완료", c: "#10b981" }, pending: { l: "입금 대기", c: "#f59e0b" }, overdue: { l: "입금 지연", c: "#ef4444" } };
  const st = stMap[d.paymentStatus];
  return (
    <div style={{ ...CARD_BASE, background: "#18181b" }}>
      <div style={{ height: 3, background: st.c === "#10b981" ? "linear-gradient(90deg,#10b981,#34d399)" : st.c === "#ef4444" ? "linear-gradient(90deg,#ef4444,#f97316)" : "linear-gradient(90deg,#f59e0b,#fbbf24)" }} />
      <div style={{ padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#f59e0b" }}>💰 GigSafe · 나의 정산</span>
          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: `${st.c}20`, color: st.c }}>{st.l}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "12px 14px", marginBottom: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(245,158,11,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{d.instrument?.split(" ")[0] || "🎵"}</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>{d.musicianName || "(이름)"}</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>{d.instrument?.split(" ").slice(1).join(" ") || "악기 미입력"}{d.role ? ` · ${d.role}` : ""}</div>
          </div>
        </div>
        <div style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, padding: "14px 16px", marginBottom: 10 }}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 3 }}>최종 실수령액</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: st.c === "#10b981" ? "#10b981" : "#fbbf24" }}>₩{fmtKRW(net)}</div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9ca3af", marginBottom: 3 }}>
              <span>계약 페이</span><span style={{ color: "#d1d5db" }}>₩{fmtKRW(gross)}</span>
            </div>
            {tax > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9ca3af" }}>
              <span>원천징수 ({d.taxRate}%)</span><span style={{ color: "#ef4444" }}>−₩{fmtKRW(tax)}</span>
            </div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 12px" }}>
            <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 2 }}>입금 예정일</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e5e7eb" }}>{d.paymentDueDate || "—"}</div>
          </div>
          <div style={{ flex: 1, background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 12px" }}>
            <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 2 }}>입금 계좌</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e5e7eb" }}>{d.bankName ? `${d.bankName} ***${d.accountLast4}` : "—"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContractPreview({ d }: { d: ContractData }) {
  const gross = parseFloat(d.grossPay) || 0;
  const rate = parseFloat(d.taxRate) / 100;
  const tax = Math.round(gross * rate);
  const net = gross - tax;
  return (
    <div style={{ ...CARD_BASE, background: "#fafafa", color: "#111827" }}>
      <div style={{ background: "#111827", padding: "16px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: "#f59e0b" }}>🎵 GigSafe</span>
          <span style={{ fontSize: 9, color: "#52525b" }}>No. {d.contractId}</span>
        </div>
        <div style={{ fontSize: 16, fontWeight: 900, color: "#fff" }}>공 연 계 약 서</div>
      </div>
      <div style={{ padding: "16px 20px" }}>
        {[
          ["공연명", d.gigTitle || "—"],
          ["일시", d.gigDate ? `${d.gigDate} ${d.startTime}~${d.endTime}` : "—"],
          ["장소", d.venue || "—"],
          ["연주자", d.musicianName ? `${d.musicianName} · ${d.instrument}` : "—"],
          ["기획사", d.organizerName || "—"],
        ].map(([label, value]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6, paddingBottom: 6, borderBottom: "1px solid #f3f4f6" }}>
            <span style={{ color: "#9ca3af" }}>{label}</span>
            <span style={{ fontWeight: 600, color: "#111827" }}>{value}</span>
          </div>
        ))}
        <div style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 10, padding: "12px 14px", margin: "12px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
            <span style={{ color: "#6b7280" }}>계약 페이</span>
            <span style={{ fontWeight: 600 }}>₩{fmtKRW(gross)}</span>
          </div>
          {tax > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
            <span style={{ color: "#6b7280" }}>원천징수 ({d.taxRate}%)</span>
            <span style={{ color: "#ef4444" }}>−₩{fmtKRW(tax)}</span>
          </div>}
          <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed #d1d5db", paddingTop: 6, marginTop: 4 }}>
            <span style={{ fontWeight: 700 }}>실수령</span>
            <span style={{ fontSize: 16, fontWeight: 900, color: "#d97706" }}>₩{fmtKRW(net)}</span>
          </div>
        </div>
        <div style={{ fontSize: 11, color: "#6b7280", background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 8, padding: "8px 12px" }}>
          취소: {d.freeCancelDays}일 전까지 무료 / 이후 {d.penaltyRate}% 위약금
        </div>
        {d.notes && <div style={{ marginTop: 10, fontSize: 11, color: "#6b7280" }}>{d.notes}</div>}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   메인 빌더 페이지
════════════════════════════════════════ */
const PAGE_TYPES = [
  { key: "gig" as PageType, emoji: "🎵", label: "공연", color: "#f59e0b" },
  { key: "rehearsal" as PageType, emoji: "🥁", label: "합주", color: "#60a5fa" },
  { key: "setlist" as PageType, emoji: "🎼", label: "셋리스트", color: "#a78bfa" },
  { key: "pay" as PageType, emoji: "💰", label: "정산", color: "#34d399" },
  { key: "contract" as PageType, emoji: "📋", label: "계약서", color: "#f97316" },
];

function BuilderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = (searchParams.get("type") as PageType) || "gig";

  const [type, setType] = useState<PageType>(initialType);
  const [view, setView] = useState<"form" | "preview">("form");
  const [copied, setCopied] = useState(false);

  const [gigData, setGigData] = useState<GigData>(DEFAULT_GIG);
  const [rehearsalData, setRehearsalData] = useState<RehearsalData>(DEFAULT_REHEARSAL);
  const [setlistData, setSetlistData] = useState<SetData>(DEFAULT_SETLIST);
  const [payData, setPayData] = useState<PayData>(DEFAULT_PAY);
  const [contractData, setContractData] = useState<ContractData>(DEFAULT_CONTRACT);

  function getCurrentData() {
    switch (type) {
      case "gig": return gigData;
      case "rehearsal": return rehearsalData;
      case "setlist": return setlistData;
      case "pay": return payData;
      case "contract": return contractData;
    }
  }

  const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  function getShareUrl() {
    const encoded = encode(getCurrentData());
    return `${window.location.origin}${bp}/share/${type}/s?d=${encoded}`;
  }

  function openPreview() {
    const encoded = encode(getCurrentData());
    window.open(`${bp}/share/${type}/s?d=${encoded}`, "_blank");
  }

  function copyLink() {
    navigator.clipboard.writeText(getShareUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const activeType = PAGE_TYPES.find(t => t.key === type)!;

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* 헤더 */}
      <div style={{ width: "100%", maxWidth: 430, position: "sticky", top: 0, zIndex: 30, background: "rgba(9,9,11,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid #18181b", padding: "12px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => router.push("/share")} style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", fontSize: 18, padding: 0, lineHeight: 1 }}>←</button>
          <span style={{ fontSize: 14, fontWeight: 800, color: "#f59e0b" }}>GigSafe</span>
          <span style={{ fontSize: 13, color: "#52525b" }}>공유 페이지 편집기</span>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 430, flex: 1, display: "flex", flexDirection: "column" }}>
        {/* 타입 탭 */}
        <div style={{ padding: "12px 16px 0", overflowX: "auto" }}>
          <div style={{ display: "flex", gap: 6, width: "max-content" }}>
            {PAGE_TYPES.map(t => (
              <button
                key={t.key}
                onClick={() => { setType(t.key); setView("form"); }}
                style={{
                  padding: "8px 14px", borderRadius: 99, border: "none", cursor: "pointer",
                  background: type === t.key ? t.color : "rgba(255,255,255,0.06)",
                  color: type === t.key ? (t.key === "setlist" ? "#fff" : "#000") : "#71717a",
                  fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", transition: "all 0.2s",
                }}
              >
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* 편집/미리보기 탭 */}
        <div style={{ padding: "10px 16px" }}>
          <div style={{ display: "flex", background: "#18181b", borderRadius: 12, padding: 4, gap: 4 }}>
            <button onClick={() => setView("form")} style={{ flex: 1, padding: "9px 0", borderRadius: 9, border: "none", background: view === "form" ? "#27272a" : "transparent", color: view === "form" ? "#f4f4f5" : "#71717a", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
              ✏️ 편집
            </button>
            <button onClick={() => setView("preview")} style={{ flex: 1, padding: "9px 0", borderRadius: 9, border: "none", background: view === "preview" ? activeType.color : "transparent", color: view === "preview" ? (type === "setlist" ? "#fff" : "#000") : "#71717a", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
              👁 미리보기
            </button>
          </div>
        </div>

        {/* 폼 / 미리보기 영역 */}
        <div style={{ flex: 1, padding: "0 16px", paddingBottom: 120, overflowY: "auto" }}>
          {view === "form" ? (
            <div style={{ paddingTop: 4 }}>
              {type === "gig" && <GigForm data={gigData} set={setGigData} />}
              {type === "rehearsal" && <RehearsalForm data={rehearsalData} set={setRehearsalData} />}
              {type === "setlist" && <SetlistForm data={setlistData} set={setSetlistData} />}
              {type === "pay" && <PayForm data={payData} set={setPayData} />}
              {type === "contract" && <ContractForm data={contractData} set={setContractData} />}
            </div>
          ) : (
            <div style={{ paddingTop: 4 }}>
              <p style={{ fontSize: 11, color: "#52525b", marginBottom: 12, textAlign: "center" }}>
                실제 공유 페이지 미리보기
              </p>
              {type === "gig" && <GigPreview d={gigData} />}
              {type === "rehearsal" && <RehearsalPreview d={rehearsalData} />}
              {type === "setlist" && <SetlistPreview d={setlistData} />}
              {type === "pay" && <PayPreview d={payData} />}
              {type === "contract" && <ContractPreview d={contractData} />}
            </div>
          )}
        </div>
      </div>

      {/* 하단 액션 바 */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 430, background: "rgba(9,9,11,0.95)",
        backdropFilter: "blur(16px)", borderTop: "1px solid #18181b",
        padding: "12px 16px 24px", zIndex: 40,
      }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={copyLink} style={{
            flex: 1, padding: "13px", borderRadius: 12, border: "1px solid #27272a",
            background: copied ? "rgba(52,211,153,0.15)" : "#18181b",
            color: copied ? "#34d399" : "#a1a1aa",
            fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
          }}>
            {copied ? "✅ 복사됨" : "🔗 링크 복사"}
          </button>
          <button onClick={openPreview} style={{
            flex: 1.4, padding: "13px", borderRadius: 12, border: "none",
            background: `linear-gradient(135deg, ${activeType.color}, ${activeType.color}cc)`,
            color: type === "setlist" || type === "contract" ? "#fff" : "#000",
            fontSize: 13, fontWeight: 800, cursor: "pointer",
          }}>
            🚀 공유 페이지 열기
          </button>
        </div>
        <p style={{ fontSize: 10, color: "#3f3f46", textAlign: "center", margin: "8px 0 0" }}>
          링크 복사 → 카카오톡/문자로 공유 · 저장 시 오프라인에서도 확인 가능
        </p>
      </div>
    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b" }}>
        Loading...
      </div>
    }>
      <BuilderContent />
    </Suspense>
  );
}
