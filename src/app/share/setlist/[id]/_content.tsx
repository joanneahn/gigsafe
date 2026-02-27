"use client";

import { useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { SETLIST_DATA } from "../../shareData";

interface Song { title: string; artist: string; key: string; bpm: string; notes: string }
interface SetData {
  gigTitle: string; date: string; venue: string;
  sets: { setNumber: number; songs: Song[] }[];
}

function decode<T>(encoded: string): T | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(encoded)))) as T; }
  catch { return null; }
}


function ShareSetlistContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const id = params?.id as string;
  const encoded = searchParams.get("d");
  const setlist: SetData =
    id === "local" ? SETLIST_DATA :
    encoded        ? (decode<SetData>(encoded) ?? SETLIST_DATA) :
                     SETLIST_DATA;

  const [activeSet, setActiveSet] = useState(0);
  const [saved, setSaved] = useState(false);

  const currentSet = setlist.sets[activeSet] ?? setlist.sets[0];

  function handleSave() { window.print(); setSaved(true); setTimeout(() => setSaved(false), 2000); }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 16px 40px" }}>
      <div className="print-card" style={{ width: "100%", maxWidth: 400, background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, overflow: "hidden", boxShadow: "0 32px 64px rgba(0,0,0,0.6)" }}>
        <div style={{ height: 4, background: "linear-gradient(90deg,#8b5cf6,#a78bfa,#ec4899)" }} />
        <div style={{ padding: "24px 24px 28px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <span style={{ fontSize: 14 }}>🎼</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#a78bfa" }}>GigSafe · 셋리스트</span>
              </div>
              <h1 style={{ fontSize: 17, fontWeight: 800, color: "#ffffff", lineHeight: 1.2, letterSpacing: "-0.4px", margin: 0 }}>{setlist.gigTitle || "(공연명)"}</h1>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>{setlist.date} · {setlist.venue}</div>
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#a78bfa", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", padding: "3px 10px", borderRadius: 99, whiteSpace: "nowrap" }}>
              {setlist.sets.length}세트
            </div>
          </div>

          {setlist.sets.length > 1 && (
            <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 4, marginBottom: 16, gap: 4 }}>
              {setlist.sets.map((s, i) => (
                <button key={i} onClick={() => setActiveSet(i)} style={{ flex: 1, padding: "9px 0", borderRadius: 9, border: "none", background: activeSet === i ? "linear-gradient(135deg,#8b5cf6,#a78bfa)" : "transparent", color: activeSet === i ? "#fff" : "#6b7280", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
                  {s.setNumber}세트
                </button>
              ))}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column" }}>
            {currentSet?.songs.map((song, idx) => (
              <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderBottom: idx < currentSet.songs.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                <div style={{ width: 26, height: 26, borderRadius: 8, background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#a78bfa", flexShrink: 0, marginTop: 1 }}>{idx + 1}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#f3f4f6", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title || "(곡명)"}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 1 }}>{song.artist}</div>
                  {song.notes && <div style={{ fontSize: 11, color: "#a78bfa", marginTop: 3, fontStyle: "italic" }}>✦ {song.notes}</div>}
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  {song.key && <div style={{ fontSize: 11, color: "#d1d5db", background: "rgba(255,255,255,0.06)", padding: "2px 7px", borderRadius: 6, marginBottom: 3, display: "inline-block" }}>{song.key}</div>}
                  {song.bpm && <div style={{ fontSize: 10, color: "#52525b" }}>♩{song.bpm}</div>}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 14, fontSize: 11, color: "#52525b", textAlign: "right" }}>총 {currentSet?.songs.length ?? 0}곡</div>

          <div className="no-print" style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button onClick={handleSave} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", color: saved ? "#10b981" : "#d1d5db", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {saved ? "✅ 저장됨" : "💾 저장하기"}
            </button>
            <button onClick={() => { if (navigator.share) { navigator.share({ title: "셋리스트", url: window.location.href }); } else { navigator.clipboard.writeText(window.location.href); alert("링크가 복사되었습니다."); } }} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              🔗 공유하기
            </button>
          </div>
        </div>
      </div>
      {id === "local" && (
        <div className="no-print" style={{ marginTop: 16, padding: "12px 16px", background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)", borderRadius: 12, maxWidth: 400, width: "100%", fontSize: 11, color: "#9ca3af", lineHeight: 1.6 }}>
          ✏️ <strong style={{ color: "#a78bfa" }}>로컬 편집 모드</strong><br />
          <code style={{ color: "#c4b5fd" }}>src/app/share/shareData.ts</code> 파일의 <code style={{ color: "#c4b5fd" }}>SETLIST_DATA</code> 수정 후 저장하면 자동 반영됩니다.
        </div>
      )}
      <div className="no-print" style={{ marginTop: 12, fontSize: 11, color: "#3f3f46", textAlign: "center" }}>
        🎵 GigSafe — 이 페이지는 오프라인에서도 저장·확인 가능합니다
      </div>
    </div>
  );
}

export default function ShareSetlistPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", color: "#a78bfa", fontSize: 14 }}>Loading...</div>}>
      <ShareSetlistContent />
    </Suspense>
  );
}
