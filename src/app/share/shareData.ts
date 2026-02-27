/* ═══════════════════════════════════════════════════════════════════
   🎵 GigSafe — 로컬 공유 페이지 데이터 파일
   ---------------------------------------------------------------
   이 파일만 수정하면 아래 localhost URL에서 바로 확인 가능합니다.
   파일 저장 시 브라우저가 자동으로 새로고침됩니다.

   📌 미리보기 URL (개발서버 실행 후 브라우저에서 열기)
      공연 정보  → http://localhost:3000/share/gig/local
      합주 일정  → http://localhost:3000/share/rehearsal/local
      셋리스트   → http://localhost:3000/share/setlist/local
      세션 정산  → http://localhost:3000/share/pay/local
      계약서     → http://localhost:3000/share/contract/local
═══════════════════════════════════════════════════════════════════ */

// ──────────────────────────────────────────
// 🎵 공연 정보
// ──────────────────────────────────────────
export const GIG_DATA = {
  title: "금요 재즈 나이트",          // 공연명
  date: "2026년 3월 1일 (토)",        // 날짜 (표시용 텍스트)
  startTime: "20:00",                 // 시작 시간
  endTime: "22:00",                   // 종료 시간
  setCount: "2",                      // 세트 수
  venue: "블루노트 서울",              // 장소명
  venueAddress: "서울 마포구 서교동",  // 장소 주소
  status: "confirmed" as const,       // "confirmed" | "pending" | "completed" | "cancelled"
  organizer: "GigSafe 기획",          // 주최/기획사 (없으면 "" 빈 문자열)
  notes: `드레스코드: 세미포멀
주차: 발렛 가능 (무료)
리허설: 공연 1시간 전 19:00`,         // 안내 사항 (없으면 "" 빈 문자열)
};

// ──────────────────────────────────────────
// 🥁 합주 일정 (여러 개 추가 가능)
// ──────────────────────────────────────────
export const REHEARSAL_DATA = {
  items: [
    {
      status: "upcoming" as const,                     // "upcoming" | "completed"
      title: "금요 재즈 나이트 리허설",
      date: "2026년 2월 28일 (금)",
      startTime: "15:00",
      endTime: "17:00",
      location: "홍대 스튜디오A",
      locationDetail: "서울 마포구 홍익동 3층",
      members: "🎹 조현진, 🎸 김재즈, 🥁 박비트, 🎷 이색소폰", // 쉼표로 구분
      notes: "곡목: Blue in Green, Autumn Leaves, So What\n악보 출력 필수",
    },
    {
      status: "upcoming" as const,
      title: "스페셜 세션 합주",
      date: "2026년 3월 6일 (목)",
      startTime: "14:00",
      endTime: "17:00",
      location: "자체 연습실",
      locationDetail: "서울 서대문구 연희동 지하 1층",
      members: "🎹 조현진, 🎸 김재즈, 🥁 박비트",
      notes: "",
    },
    {
      status: "completed" as const,
      title: "1월 정기 합주",
      date: "2026년 1월 25일 (일)",
      startTime: "13:00",
      endTime: "16:00",
      location: "홍대 스튜디오B",
      locationDetail: "",
      members: "🎹 조현진, 🎸 김재즈, 🥁 박비트, 🎷 이색소폰",
      notes: "",
    },
  ],
};

// ──────────────────────────────────────────
// 🎼 셋리스트 (세트별, 곡별 편집)
// ──────────────────────────────────────────
export const SETLIST_DATA = {
  gigTitle: "금요 재즈 나이트",
  date: "2026.03.01",
  venue: "블루노트 서울",
  sets: [
    {
      setNumber: 1,
      songs: [
        { title: "So What",                artist: "Miles Davis",          key: "D도리안", bpm: "136", notes: "솔로: 피아노 → 기타" },
        { title: "Autumn Leaves",           artist: "Joseph Kosma",         key: "G단조",  bpm: "112", notes: "" },
        { title: "Blue in Green",           artist: "Miles Davis",          key: "F장조",  bpm: "68",  notes: "피아노 인트로" },
        { title: "All the Things You Are",  artist: "Jerome Kern",          key: "Ab장조", bpm: "120", notes: "" },
        { title: "Summertime",              artist: "George Gershwin",      key: "A단조",  bpm: "80",  notes: "끝 페이드아웃" },
      ],
    },
    {
      setNumber: 2,
      songs: [
        { title: "Fly Me to the Moon",      artist: "Bart Howard",          key: "C장조",  bpm: "142", notes: "" },
        { title: "Take Five",               artist: "Dave Brubeck",         key: "Eb단조", bpm: "176", notes: "5/4박자 주의" },
        { title: "Spain",                   artist: "Chick Corea",          key: "D장조",  bpm: "200", notes: "마지막 곡, 에너지 최고조" },
      ],
    },
  ],
};

// ──────────────────────────────────────────
// 💰 세션 정산 (개인 - 본인 정보만 입력)
// ──────────────────────────────────────────
export const PAY_DATA = {
  // 연주자 정보
  musicianName: "조현진",
  instrument: "🎹 피아노",   // 이모지 + 악기명
  role: "리더",               // 역할 (없으면 "" 빈 문자열)

  // 공연 정보
  gigTitle: "금요 재즈 나이트",
  gigDate: "2026.03.01 (토)",
  venue: "블루노트 서울",
  startTime: "20:00",
  endTime: "22:00",

  // 정산 정보
  grossPay: "500000",                   // 계약 페이 (원 단위 숫자)
  taxRate: "3.3" as const,              // "3.3" | "8.8" | "0"
  paymentStatus: "pending" as const,   // "pending" | "paid" | "overdue"
  paymentDueDate: "2026.03.01",         // 입금 예정일
  bankName: "신한은행",                  // 은행명
  accountLast4: "7234",                 // 계좌 끝 4자리
};

// ──────────────────────────────────────────
// 📋 계약서 (최소 필수 정보)
// ──────────────────────────────────────────
export const CONTRACT_DATA = {
  contractId: "GS-2026-0301-001",       // 계약 번호 (자유롭게 변경 가능)

  // 공연 정보
  gigTitle: "금요 재즈 나이트",
  gigDate: "2026년 3월 1일 (토)",
  startTime: "20:00",
  endTime: "22:00",
  setCount: "2",
  venue: "블루노트 서울",
  venueAddress: "서울 마포구 서교동 123-4",

  // 연주자
  musicianName: "조현진",
  instrument: "피아노",
  role: "리더",

  // 기획사
  organizerName: "GigSafe 기획",
  organizerContact: "02-1234-5678",

  // 정산
  grossPay: "500000",           // 계약 페이 (원 단위)
  taxRate: "3.3" as const,     // "3.3" | "8.8" | "0"
  paymentDueDate: "공연 당일 (2026.03.01)",

  // 취소 정책
  freeCancelDays: "7",          // 무료 취소 가능 기간 (일)
  penaltyRate: "30",            // 이후 위약금 비율 (%)

  // 기타
  notes: "드레스코드: 세미포멀 / 리허설: 공연 1시간 전",
};
