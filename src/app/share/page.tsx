"use client";

import { useRouter } from "next/navigation";

const PAGE_TYPES = [
  {
    key: "gig",
    emoji: "🎵",
    label: "공연 정보",
    desc: "날짜 · 장소 · 시간 · 안내사항",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    border: "rgba(245,158,11,0.25)",
  },
  {
    key: "rehearsal",
    emoji: "🥁",
    label: "합주 일정",
    desc: "예정 / 완료 · 장소 · 참여 멤버",
    color: "#60a5fa",
    bg: "rgba(96,165,250,0.1)",
    border: "rgba(96,165,250,0.25)",
  },
  {
    key: "setlist",
    emoji: "🎼",
    label: "셋리스트",
    desc: "곡목 · 키 · BPM · 세트 구성",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.1)",
    border: "rgba(167,139,250,0.25)",
  },
  {
    key: "pay",
    emoji: "💰",
    label: "세션 정산",
    desc: "계약 페이 · 세금 · 실수령 · 입금 상태",
    color: "#34d399",
    bg: "rgba(52,211,153,0.1)",
    border: "rgba(52,211,153,0.25)",
  },
  {
    key: "contract",
    emoji: "📋",
    label: "계약서",
    desc: "공연 조건 · 정산 · 취소 정책 · 서명",
    color: "#f97316",
    bg: "rgba(249,115,22,0.1)",
    border: "rgba(249,115,22,0.25)",
  },
] as const;

export default function ShareIndexPage() {
  const router = useRouter();

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "24px 16px 48px",
      }}
    >
      {/* 헤더 */}
      <div style={{ width: "100%", maxWidth: 400, marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 22 }}>🎵</span>
          <span style={{ fontSize: 20, fontWeight: 900, color: "#f59e0b", letterSpacing: "-0.5px" }}>
            GigSafe
          </span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: "#52525b",
              background: "rgba(255,255,255,0.07)",
              padding: "2px 8px",
              borderRadius: 99,
              marginLeft: 2,
            }}
          >
            SHARE
          </span>
        </div>
        <p style={{ fontSize: 13, color: "#6b7280", margin: 0, lineHeight: 1.5 }}>
          앱 설치 없이 링크 하나로<br />
          공연·합주 정보를 바로 확인하세요
        </p>
      </div>

      {/* 로컬 편집 모드 안내 */}
      <div style={{ width: "100%", maxWidth: 400, marginBottom: 20, background: "rgba(96,165,250,0.07)", border: "1px solid rgba(96,165,250,0.2)", borderRadius: 16, padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 16 }}>🛠️</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#60a5fa" }}>로컬 편집 모드</span>
        </div>
        <p style={{ fontSize: 11, color: "#6b7280", margin: "0 0 12px", lineHeight: 1.6 }}>
          <code style={{ color: "#93c5fd" }}>src/app/share/shareData.ts</code> 파일을 수정하면<br />
          아래 링크에서 바로 확인할 수 있습니다.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {[
            { emoji: "🎵", label: "공연 정보", path: "/share/gig/local", color: "#f59e0b" },
            { emoji: "🥁", label: "합주 일정", path: "/share/rehearsal/local", color: "#60a5fa" },
            { emoji: "🎼", label: "셋리스트",  path: "/share/setlist/local",   color: "#a78bfa" },
            { emoji: "💰", label: "세션 정산", path: "/share/pay/local",       color: "#34d399" },
            { emoji: "📋", label: "계약서",    path: "/share/contract/local",  color: "#f97316" },
          ].map(({ emoji, label, path, color }) => (
            <button
              key={path}
              onClick={() => router.push(path)}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, border: `1px solid ${color}30`, background: `${color}10`, cursor: "pointer", textAlign: "left" }}
            >
              <span style={{ fontSize: 14 }}>{emoji}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color }}>{label}</span>
              <code style={{ fontSize: 10, color: "#52525b", marginLeft: "auto" }}>{path}</code>
            </button>
          ))}
        </div>
      </div>

      {/* 편집기 바로가기 */}
      <div style={{ width: "100%", maxWidth: 400, marginBottom: 20 }}>
        <button
          onClick={() => router.push("/share/builder")}
          style={{
            width: "100%",
            padding: "16px 20px",
            borderRadius: 16,
            border: "none",
            background: "linear-gradient(135deg, #f59e0b, #f97316)",
            color: "#000",
            display: "flex",
            alignItems: "center",
            gap: 12,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <span style={{ fontSize: 24 }}>✏️</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800 }}>공유 페이지 만들기</div>
            <div style={{ fontSize: 11, marginTop: 2, opacity: 0.7 }}>
              직접 입력 → 미리보기 → 링크 공유
            </div>
          </div>
          <span style={{ marginLeft: "auto", fontSize: 18, opacity: 0.6 }}>›</span>
        </button>
      </div>

      {/* 페이지 타입 카드 */}
      <div style={{ width: "100%", maxWidth: 400 }}>
        <p
          style={{
            fontSize: 11,
            color: "#52525b",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            marginBottom: 12,
          }}
        >
          공유 가능한 페이지
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {PAGE_TYPES.map((t) => (
            <button
              key={t.key}
              onClick={() => router.push(`/share/builder?type=${t.key}`)}
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: 14,
                border: `1px solid ${t.border}`,
                background: t.bg,
                display: "flex",
                alignItems: "center",
                gap: 14,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: `${t.color}20`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  flexShrink: 0,
                }}
              >
                {t.emoji}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: t.color }}>
                  {t.label}
                </div>
                <div style={{ fontSize: 11, color: "#71717a", marginTop: 2 }}>
                  {t.desc}
                </div>
              </div>
              <span style={{ fontSize: 16, color: "#52525b" }}>›</span>
            </button>
          ))}
        </div>
      </div>

      {/* 푸터 */}
      <div
        style={{
          marginTop: 32,
          fontSize: 11,
          color: "#3f3f46",
          textAlign: "center",
          lineHeight: 1.7,
        }}
      >
        💾 링크를 저장하면 오프라인에서도 확인 가능
        <br />
        🔒 정산 정보는 수신자 본인만 열람 가능
      </div>
    </div>
  );
}
