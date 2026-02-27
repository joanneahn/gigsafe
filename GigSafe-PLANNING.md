# 🎵 GigSafe — 공연자·세션 뮤지션을 위한 페이 보호 플랫폼

## 프로젝트 개요

**프로덕트명:** GigSafe (긱세이프)
**슬로건:** "연주에만 집중하세요. 정산은 저희가 합니다."
**타겟:** 재즈/공연 세션 뮤지션, 공연 기획자, 업장(라이브바·재즈바·호텔)
**브랜드 아이덴티티:** 아티스트의 노동권 보호 + 건강한 공연 생태계

---

## 1. 기술 스택 (2026 바이브코딩 최적화)

### 왜 이 스택인가?

| 레이어 | 기술 | 선택 이유 |
|--------|------|-----------|
| **프레임워크** | Next.js 15+ (App Router) | RSC, Server Actions로 API 레이어 최소화. Claude Code와 궁합 최고 |
| **언어** | TypeScript (strict) | 바이브코딩 시 타입 추론으로 에러 사전 방지 |
| **스타일링** | Tailwind CSS 4 + shadcn/ui | 프롬프트 한 줄로 컴포넌트 생성 가능 |
| **백엔드/DB** | Supabase (Postgres + Auth + Edge Functions) | SQL 기반이라 Claude가 스키마·쿼리 생성 정확도 높음 |
| **결제** | 토스페이먼츠 API | 한국 시장 최적화, 분할 정산(Split Payment) 지원 |
| **알림** | 카카오 알림톡 API + Web Push | 뮤지션들의 주 소통 채널이 카톡 |
| **배포** | Vercel | Next.js 네이티브 배포, Preview URL로 빠른 피드백 |
| **모바일** | PWA (Progressive Web App) | 별도 앱스토어 배포 없이 모바일 최적화 |
| **PDF 생성** | @react-pdf/renderer | 계약서·내용증명 PDF 자동 생성 |
| **상태관리** | Zustand + TanStack Query | 가볍고 Claude Code 친화적 |

### 프로젝트 초기화 (Claude Code 첫 프롬프트)

```
npx create-next-app@latest gigsafe --typescript --tailwind --eslint --app --src-dir
cd gigsafe
npx shadcn@latest init
npm install @supabase/supabase-js @supabase/ssr zustand @tanstack/react-query
npm install @react-pdf/renderer date-fns zod react-hook-form
```

---

## 2. 필수 기능 명세서 (Feature Specification)

### Feature 1: 스마트 간이계약 엔진

**목적:** 구두계약 관행을 대체하여 법적 증거력 있는 디지털 계약 체결

#### 데이터 모델

```typescript
// types/contract.ts
interface GigContract {
  id: string;                    // UUID
  status: 'draft' | 'pending' | 'accepted' | 'completed' | 'disputed' | 'cancelled';
  
  // 계약 당사자
  organizer_id: string;          // 기획자/업장 ID
  leader_id: string;             // 밴드 리더/대표 뮤지션 ID
  
  // 공연 정보 (필수 3요소 ①: 내용)
  gig_title: string;             // "금요 재즈 나이트"
  venue_name: string;            // "블루노트 서울"
  venue_address: string;
  gig_date: Date;                // 공연일
  set_start_time: string;        // "20:00"
  set_end_time: string;          // "22:00"
  set_count: number;             // 세트 수
  
  // 정산 정보 (필수 3요소 ②: 변제기, ③: 페이)
  total_pay: number;             // 총 공연비
  payment_due_date: Date;        // 입금 예정일 (변제기)
  payment_method: 'platform_escrow' | 'direct_transfer';
  
  // 취소 조항
  cancellation_policy: {
    free_cancel_days: number;    // 무료 취소 가능일 (공연 N일 전)
    penalty_rate: number;        // 위약금 비율 (0.3 = 30%)
  };
  
  // 세션 멤버 배분
  members: SessionMember[];
  
  // 메타
  created_at: Date;
  accepted_at?: Date;
  contract_pdf_url?: string;     // 생성된 계약서 PDF
  kakao_confirmed: boolean;      // 카톡 확인 여부
}

interface SessionMember {
  user_id: string;
  name: string;
  instrument: string;            // "피아노", "베이스", "드럼" 등
  pay_amount: number;            // 개인 배분 금액
  bank_code: string;
  account_number: string;        // 암호화 저장
  tax_type: '3.3' | '8.8' | 'none';  // 원천징수 유형
  status: 'pending' | 'confirmed';
}
```

#### 핵심 비즈니스 로직

```
[계약 생성 플로우]
1. 기획자가 공연 정보 입력 → 드래프트 생성
2. 세션 멤버 추가 + 개별 페이 배분 설정
3. 취소 위약금 조항 자동 포함 (기본값: 7일 전 무료, 이후 30%)
4. "계약서 미리보기" → PDF 자동 생성
5. 카카오 알림톡으로 전체 멤버에게 발송
6. 각 멤버가 "확인" 탭 → 청약·승낙 의사 합치 성립
7. 전원 확인 시 status → 'accepted'로 전환
```

#### 화면 목록

| 화면ID | 화면명 | 설명 |
|--------|--------|------|
| C-01 | 계약 생성 (Step 1: 공연정보) | 공연명, 날짜, 시간, 장소, 세트 수 |
| C-02 | 계약 생성 (Step 2: 멤버·정산) | 세션 멤버 추가, 개별 페이 배분, 세금 유형 |
| C-03 | 계약 생성 (Step 3: 조건·확인) | 변제기, 취소 조건, 최종 미리보기 |
| C-04 | 계약서 PDF 뷰어 | 생성된 계약서 열람 + 다운로드 |
| C-05 | 카톡 확인 랜딩 | 알림톡 링크 클릭 시 열리는 확인 페이지 |

---

### Feature 2: 세션별 자동 정산 (Split Payment)

**목적:** 리더 1인 몰아주기 관행 근절, 개인별 원천징수 자동 처리

#### 데이터 모델

```typescript
// types/payment.ts
interface PaymentTransaction {
  id: string;
  contract_id: string;
  
  // 입금 (기획자 → 플랫폼)
  total_amount: number;
  deposited_at?: Date;
  deposit_status: 'pending' | 'received' | 'failed';
  
  // 분배 (플랫폼 → 개별 멤버)
  distributions: PaymentDistribution[];
  
  // 수수료
  platform_fee: number;          // 플랫폼 수수료 (총액의 3%)
  platform_fee_payer: 'organizer' | 'split';
}

interface PaymentDistribution {
  member_id: string;
  gross_amount: number;          // 세전 금액
  tax_rate: number;              // 0.033 (3.3%)
  tax_amount: number;            // 원천징수액
  net_amount: number;            // 실수령액
  transfer_status: 'pending' | 'processing' | 'completed' | 'failed';
  transferred_at?: Date;
  receipt_url?: string;          // 지급명세서 URL
}
```

#### 정산 프로세스

```
[자동 정산 플로우]
1. 공연 완료 → status: 'completed'
2. 기획자에게 "정산 요청" 알림톡 발송 (변제기 기준)
3. 기획자가 플랫폼 가상계좌로 총액 입금
4. 입금 확인 (웹훅) → 자동 분배 계산
   - 각 멤버별: (개인 페이) - (원천세 3.3%) = 실수령액
5. 개별 계좌로 자동 송금 (토스페이먼츠 서브몰 정산)
6. 각 멤버에게 "입금 완료" 알림 + 지급명세서 발급
```

#### 화면 목록

| 화면ID | 화면명 | 설명 |
|--------|--------|------|
| P-01 | 정산 대시보드 (뮤지션) | 입금 예정·완료 내역, 월별 수입 차트 |
| P-02 | 정산 대시보드 (기획자) | 지급 예정·완료 내역, 총 지출 현황 |
| P-03 | 정산 상세 | 계약별 분배 내역, 세금 명세 |
| P-04 | 연간 소득 리포트 | 종합소득세 신고용 연간 수입 집계 |

---

### Feature 3: 소멸시효 관리 + 자동 독촉 시스템

**목적:** 공연비 채권 소멸시효(1년) 내 권리 행사 보장

#### 데이터 모델

```typescript
// types/collection.ts
interface DebtTracker {
  id: string;
  contract_id: string;
  creditor_id: string;           // 채권자 (뮤지션)
  debtor_id: string;             // 채무자 (기획자/업장)
  
  amount_owed: number;
  due_date: Date;                // 변제기
  statute_expiry: Date;          // 소멸시효 만료일 (due_date + 1년)
  days_remaining: number;        // 남은 일수 (계산 필드)
  
  // 독촉 이력
  reminders: ReminderLog[];
  
  // 법적 조치
  legal_actions: {
    certified_mail_sent: boolean;      // 내용증명 발송 여부
    certified_mail_date?: Date;
    small_claims_filed: boolean;       // 소액소송 제기 여부
    small_claims_date?: Date;
  };
  
  status: 'overdue' | 'reminded' | 'legal_notice' | 'resolved' | 'expired';
}

interface ReminderLog {
  sent_at: Date;
  type: 'auto_kakao' | 'auto_sms' | 'manual' | 'certified_mail';
  message_preview: string;
  delivery_status: 'sent' | 'delivered' | 'read';
}
```

#### 자동화 타임라인

```
[소멸시효 관리 자동화]

D+0   변제기 도래 → "입금 확인 요청" 알림톡 (기획자에게)
D+3   미입금 시 → "1차 페이 요청" 알림톡
D+7   미입금 시 → "2차 페이 요청" 알림톡 + 뮤지션에게 상황 안내
D+14  미입금 시 → "최종 요청" 알림톡 (법적 조치 예고 문구 포함)
D+30  미입금 시 → 내용증명 발송 버튼 활성화 (뮤지션 화면)
D+180 시효 6개월 전 → ⚠️ "소멸시효 경고" 긴급 알림
D+330 시효 1개월 전 → 🚨 "소멸시효 임박" + 소액소송 가이드 제공
D+365 소멸시효 만료 → 법적 권리 소멸 안내
```

#### 화면 목록

| 화면ID | 화면명 | 설명 |
|--------|--------|------|
| D-01 | 미수금 대시보드 | 미지급 건 목록, 시효 카운트다운, 긴급도별 정렬 |
| D-02 | 독촉 이력 상세 | 발송된 알림 내역, 읽음 확인 |
| D-03 | 내용증명 작성기 | 계약 데이터 기반 자동 채움 + PDF 생성 |
| D-04 | 나홀로 소송 가이드 | 소액소송 절차 안내 + 소장 양식 자동 작성 |

---

### Feature 4: 평판 시스템 (블랙/화이트리스트)

**목적:** 상습 미지급 업장 정보 공유로 반복 피해 방지

#### 데이터 모델

```typescript
// types/reputation.ts
interface VenueReputation {
  venue_id: string;
  venue_name: string;
  
  // 통계 (자동 계산)
  total_gigs: number;
  on_time_payment_rate: number;  // 정시 지급률 (0~1)
  avg_payment_delay_days: number;
  dispute_count: number;
  
  // 등급 (자동 산정)
  trust_grade: 'S' | 'A' | 'B' | 'C' | 'F';
  // S: 정시지급 95%+, A: 85%+, B: 70%+, C: 50%+, F: 50% 미만
  
  // 리뷰
  reviews: VenueReview[];
  
  // 배지
  badges: ('fast_payer' | 'verified' | 'repeat_offender' | 'caution')[];
}

interface VenueReview {
  reviewer_id: string;
  contract_id: string;           // 실제 공연 기반 리뷰만 허용
  scores: {
    payment_speed: 1 | 2 | 3 | 4 | 5;
    communication: 1 | 2 | 3 | 4 | 5;
    facility: 1 | 2 | 3 | 4 | 5;
    would_work_again: boolean;
  };
  comment?: string;
  created_at: Date;
}
```

#### 화면 목록

| 화면ID | 화면명 | 설명 |
|--------|--------|------|
| R-01 | 업장 검색 + 랭킹 | 신뢰도 순 업장 목록, 필터 (지역/등급) |
| R-02 | 업장 프로필 | 상세 평점, 리뷰, 지급 통계 차트 |
| R-03 | 리뷰 작성 | 공연 완료 후 평가 (실거래 인증) |
| R-04 | 뮤지션 프로필 | 연주 이력, 악기, 포트폴리오 (선택 공개) |

---

## 3. MVP 기능 상세 기획안

### MVP 범위 (8주 스프린트)

**핵심 원칙: "계약 → 정산 → 독촉" 한 사이클이 돌아가면 MVP**

#### Sprint 1-2 (Week 1-2): 기반 구축

```
☐ Supabase 프로젝트 세팅 + DB 스키마 마이그레이션
☐ Next.js 프로젝트 초기화 + shadcn/ui 컴포넌트 세팅
☐ 카카오 소셜 로그인 (뮤지션/기획자 역할 선택)
☐ 사용자 프로필 CRUD (이름, 악기, 계좌정보)
☐ PWA 기본 설정 (manifest.json, service worker)
```

#### Sprint 3-4 (Week 3-4): 스마트 계약

```
☐ 계약 생성 3단계 폼 (공연정보 → 멤버배분 → 조건확인)
☐ 계약서 PDF 자동 생성 (@react-pdf/renderer)
☐ 카카오 알림톡 연동 (계약 확인 요청 발송)
☐ 계약 확인 랜딩페이지 (멤버별 수락/거절)
☐ 계약 목록 + 상태 관리 대시보드
```

#### Sprint 5-6 (Week 5-6): 자동 정산

```
☐ 토스페이먼츠 연동 (가상계좌 발급)
☐ 입금 확인 웹훅 처리
☐ 분배금 자동 계산 (원천세 3.3% 공제)
☐ 개별 계좌 송금 처리
☐ 정산 대시보드 (뮤지션/기획자 각각)
☐ 지급명세서 PDF 생성
```

#### Sprint 7-8 (Week 7-8): 독촉 + 평판

```
☐ 미지급 자동 감지 + 알림톡 독촉 발송 (Supabase Edge Function cron)
☐ 소멸시효 카운트다운 UI
☐ 내용증명 초안 자동 생성 (PDF)
☐ 업장 평판 점수 자동 계산
☐ 업장 검색 + 리뷰 시스템
☐ 전체 QA + 베타 테스터 모집
```

---

## 4. Supabase DB 스키마

```sql
-- Claude Code 프롬프트용 SQL

-- 사용자
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kakao_id TEXT UNIQUE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('musician', 'organizer', 'both')),
  instruments TEXT[],             -- {'피아노', '베이스'}
  bank_code TEXT,
  account_number TEXT,            -- 암호화 필요
  profile_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 업장
CREATE TABLE venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id),
  name TEXT NOT NULL,
  address TEXT,
  category TEXT CHECK (category IN ('jazz_bar', 'live_bar', 'hotel', 'festival', 'corporate', 'other')),
  trust_grade TEXT DEFAULT 'B' CHECK (trust_grade IN ('S', 'A', 'B', 'C', 'F')),
  on_time_rate NUMERIC(3,2) DEFAULT 1.00,
  total_gigs INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 계약
CREATE TABLE contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'pending', 'accepted', 'completed', 'disputed', 'cancelled')),
  organizer_id UUID REFERENCES users(id),
  leader_id UUID REFERENCES users(id),
  venue_id UUID REFERENCES venues(id),
  
  gig_title TEXT NOT NULL,
  gig_date DATE NOT NULL,
  set_start_time TIME,
  set_end_time TIME,
  set_count INTEGER DEFAULT 1,
  
  total_pay INTEGER NOT NULL,     -- 원 단위
  payment_due_date DATE NOT NULL,
  
  free_cancel_days INTEGER DEFAULT 7,
  penalty_rate NUMERIC(3,2) DEFAULT 0.30,
  
  contract_pdf_url TEXT,
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- 세션 멤버
CREATE TABLE contract_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  instrument TEXT,
  pay_amount INTEGER NOT NULL,
  tax_type TEXT DEFAULT '3.3' CHECK (tax_type IN ('3.3', '8.8', 'none')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'declined')),
  confirmed_at TIMESTAMPTZ
);

-- 정산
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID REFERENCES contracts(id),
  total_amount INTEGER NOT NULL,
  platform_fee INTEGER DEFAULT 0,
  deposit_status TEXT DEFAULT 'pending'
    CHECK (deposit_status IN ('pending', 'received', 'failed')),
  virtual_account_number TEXT,
  deposited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 개별 분배
CREATE TABLE payment_distributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID REFERENCES payments(id) ON DELETE CASCADE,
  member_id UUID REFERENCES contract_members(id),
  gross_amount INTEGER NOT NULL,
  tax_amount INTEGER NOT NULL,
  net_amount INTEGER NOT NULL,
  transfer_status TEXT DEFAULT 'pending'
    CHECK (transfer_status IN ('pending', 'processing', 'completed', 'failed')),
  transferred_at TIMESTAMPTZ,
  receipt_url TEXT
);

-- 미수금 추적
CREATE TABLE debt_trackers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID REFERENCES contracts(id),
  creditor_id UUID REFERENCES users(id),
  debtor_id UUID REFERENCES users(id),
  amount_owed INTEGER NOT NULL,
  due_date DATE NOT NULL,
  statute_expiry DATE NOT NULL,   -- due_date + 365일
  status TEXT DEFAULT 'overdue'
    CHECK (status IN ('overdue', 'reminded', 'legal_notice', 'resolved', 'expired')),
  certified_mail_sent BOOLEAN DEFAULT false,
  certified_mail_date DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 독촉 이력
CREATE TABLE reminder_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  debt_tracker_id UUID REFERENCES debt_trackers(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('auto_kakao', 'auto_sms', 'manual', 'certified_mail')),
  message_preview TEXT,
  delivery_status TEXT DEFAULT 'sent'
    CHECK (delivery_status IN ('sent', 'delivered', 'read')),
  sent_at TIMESTAMPTZ DEFAULT now()
);

-- 업장 리뷰
CREATE TABLE venue_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID REFERENCES venues(id),
  reviewer_id UUID REFERENCES users(id),
  contract_id UUID REFERENCES contracts(id),  -- 실거래 인증
  payment_speed INTEGER CHECK (payment_speed BETWEEN 1 AND 5),
  communication INTEGER CHECK (communication BETWEEN 1 AND 5),
  facility INTEGER CHECK (facility BETWEEN 1 AND 5),
  would_work_again BOOLEAN,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(reviewer_id, contract_id)  -- 공연당 1리뷰
);

-- RLS 정책 (Supabase Row Level Security)
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
-- ... 각 테이블별 정책 추가 필요
```

---

## 5. 화면 설계서 (Screen Design Spec)

### 5.1 전체 화면 맵

```
[공통]
├── 로그인/회원가입 (카카오)
├── 역할 선택 (뮤지션/기획자/겸업)
└── 프로필 설정

[뮤지션 뷰]
├── 🏠 홈 대시보드
│   ├── 다가오는 공연 캘린더
│   ├── 입금 예정 요약
│   └── 미수금 경고 배너
├── 📋 내 계약
│   ├── 진행 중 / 완료 / 분쟁
│   └── 계약 상세 → PDF 보기
├── 💰 정산
│   ├── 입금 내역 (타임라인)
│   ├── 월별 수입 차트
│   └── 연간 소득 리포트
├── ⚠️ 미수금 관리
│   ├── 시효 카운트다운 리스트
│   ├── 독촉 이력
│   └── 내용증명 / 소송 가이드
├── 🏪 업장 탐색
│   ├── 신뢰도 랭킹
│   └── 업장 상세 + 리뷰
└── 👤 마이페이지
    ├── 프로필 편집
    ├── 계좌 관리
    └── 알림 설정

[기획자 뷰]
├── 🏠 홈 대시보드
│   ├── 예정 공연 목록
│   └── 지급 예정 요약
├── ➕ 공연 등록 (계약 생성)
│   ├── Step 1: 공연 정보
│   ├── Step 2: 멤버 · 정산
│   └── Step 3: 조건 · 확인
├── 💳 정산 관리
│   ├── 지급 대기 목록
│   └── 지급 완료 내역
└── 📊 업장 관리
    ├── 내 업장 프로필
    └── 받은 리뷰 관리
```

### 5.2 핵심 화면 상세 스펙

#### 화면 H-01: 뮤지션 홈 대시보드

```
┌─────────────────────────────────────┐
│  GigSafe          🔔  👤           │
├─────────────────────────────────────┤
│                                     │
│  안녕하세요, 조현진님 🎹            │
│                                     │
│  ┌─────────┐ ┌─────────┐           │
│  │ 이번 달  │ │ 미수금   │           │
│  │ 수입     │ │         │           │
│  │ ₩2,400K │ │ ₩300K  │           │
│  │ ▲12%    │ │ 1건 ⚠️  │           │
│  └─────────┘ └─────────┘           │
│                                     │
│  📅 다가오는 공연                    │
│  ┌─────────────────────────────┐   │
│  │ 🟢 03.01 (토) 20:00        │   │
│  │    블루노트 서울 - 재즈 나이트│   │
│  │    페이: ₩400,000  계약완료 │   │
│  ├─────────────────────────────┤   │
│  │ 🟡 03.08 (토) 19:00        │   │
│  │    올댓재즈 - 스페셜 세션    │   │
│  │    페이: ₩350,000  확인대기 │   │
│  └─────────────────────────────┘   │
│                                     │
│  ⚠️ 미수금 알림                     │
│  ┌─────────────────────────────┐   │
│  │ 🔴 라운지M - ₩300,000      │   │
│  │    소멸시효 D-142            │   │
│  │    [독촉 보내기] [상세보기]  │   │
│  └─────────────────────────────┘   │
│                                     │
├─────────────────────────────────────┤
│  🏠    📋    💰    ⚠️    👤       │
│  홈    계약   정산  미수금  더보기   │
└─────────────────────────────────────┘
```

**컴포넌트 구조:**
```
<DashboardPage>
  <Header />
  <StatsCards income={} unpaid={} />
  <UpcomingGigs gigs={} />
  <UnpaidAlert debts={} />
  <BottomNav active="home" />
</DashboardPage>
```

#### 화면 C-01~03: 계약 생성 (3단계 스텝퍼)

```
Step 1/3: 공연 정보
┌─────────────────────────────────────┐
│  ← 공연 등록                        │
│  ━━━━━━━━━━━━━● ○ ○               │
│  공연 정보  멤버·정산  조건·확인     │
├─────────────────────────────────────┤
│                                     │
│  공연명 *                           │
│  ┌─────────────────────────────┐   │
│  │ 금요 재즈 나이트              │   │
│  └─────────────────────────────┘   │
│                                     │
│  업장 선택 *                        │
│  ┌─────────────────────────────┐   │
│  │ 🔍 블루노트 서울      [S급] │   │
│  └─────────────────────────────┘   │
│                                     │
│  공연 날짜 *        세트 수         │
│  ┌──────────┐  ┌──────────────┐   │
│  │ 2026.03.01│  │ 2세트         │   │
│  └──────────┘  └──────────────┘   │
│                                     │
│  시작 시간 *       종료 시간 *      │
│  ┌──────────┐  ┌──────────────┐   │
│  │ 20:00    │  │ 22:00        │   │
│  └──────────┘  └──────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │       다음 단계 →             │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘

Step 2/3: 멤버 · 정산
┌─────────────────────────────────────┐
│  ← 공연 등록                        │
│  ○ ━━━━━━━━━━━● ○                 │
│  공연 정보  멤버·정산  조건·확인     │
├─────────────────────────────────────┤
│                                     │
│  총 공연비 *                        │
│  ┌─────────────────────────────┐   │
│  │ ₩ 1,600,000                 │   │
│  └─────────────────────────────┘   │
│                                     │
│  세션 멤버 배분                      │
│  ┌─────────────────────────────┐   │
│  │ 🎹 조현진 (리더)             │   │
│  │    ₩500,000  세금: 3.3%     │   │
│  ├─────────────────────────────┤   │
│  │ 🎸 김재즈                    │   │
│  │    ₩400,000  세금: 3.3%     │   │
│  ├─────────────────────────────┤   │
│  │ 🥁 박비트                    │   │
│  │    ₩400,000  세금: 3.3%     │   │
│  ├─────────────────────────────┤   │
│  │ 🎷 이색소폰                  │   │
│  │    ₩300,000  세금: 3.3%     │   │
│  └─────────────────────────────┘   │
│  [ + 멤버 추가 ]                    │
│                                     │
│  남은 금액: ₩0 ✅                   │
│                                     │
│  ┌──────────┐  ┌──────────────┐   │
│  │  ← 이전  │  │  다음 단계 → │   │
│  └──────────┘  └──────────────┘   │
└─────────────────────────────────────┘

Step 3/3: 조건 · 확인
┌─────────────────────────────────────┐
│  ← 공연 등록                        │
│  ○ ○ ━━━━━━━━━━━●                 │
│  공연 정보  멤버·정산  조건·확인     │
├─────────────────────────────────────┤
│                                     │
│  입금 예정일 (변제기) *             │
│  ┌─────────────────────────────┐   │
│  │ 공연 당일 (2026.03.01)      │   │
│  │ ○ 공연 후 3일 이내           │   │
│  │ ○ 공연 후 7일 이내           │   │
│  │ ○ 직접 설정: ____           │   │
│  └─────────────────────────────┘   │
│                                     │
│  취소 위약금                        │
│  ┌─────────────────────────────┐   │
│  │ 공연 7일 전까지 무료 취소    │   │
│  │ 이후 취소 시 위약금 30%      │   │
│  │ [조건 변경]                  │   │
│  └─────────────────────────────┘   │
│                                     │
│  📋 계약서 미리보기                  │
│  ┌─────────────────────────────┐   │
│  │ ┌───────────────────────┐   │   │
│  │ │  공 연 계 약 서         │   │   │
│  │ │  금요 재즈 나이트       │   │   │
│  │ │  2026.03.01 20:00     │   │   │
│  │ │  블루노트 서울          │   │   │
│  │ │  총 페이: ₩1,600,000  │   │   │
│  │ │  ...                  │   │   │
│  │ └───────────────────────┘   │   │
│  │        [PDF 다운로드]        │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  📱 카카오톡으로 계약 발송    │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

#### 화면 D-01: 미수금 대시보드

```
┌─────────────────────────────────────┐
│  ← 미수금 관리                      │
├─────────────────────────────────────┤
│                                     │
│  총 미수금                          │
│  ┌─────────────────────────────┐   │
│  │      ₩ 1,300,000            │   │
│  │      3건 미지급              │   │
│  └─────────────────────────────┘   │
│                                     │
│  [긴급순] [금액순] [최신순]         │
│                                     │
│  🔴 시효 임박                       │
│  ┌─────────────────────────────┐   │
│  │ 라운지M                     │   │
│  │ ₩300,000 · 2025.08.15 공연 │   │
│  │ ┌──────────────────────┐   │   │
│  │ │ ████████░░ D-142     │   │   │
│  │ │ 소멸시효 61% 경과     │   │   │
│  │ └──────────────────────┘   │   │
│  │ 독촉 3회 발송 · 읽음 2회   │   │
│  │ [내용증명 발송] [상세]     │   │
│  └─────────────────────────────┘   │
│                                     │
│  🟡 독촉 진행 중                    │
│  ┌─────────────────────────────┐   │
│  │ 호텔R 라운지                │   │
│  │ ₩600,000 · 2026.01.20 공연 │   │
│  │ ┌──────────────────────┐   │   │
│  │ │ ██░░░░░░░░ D-329     │   │   │
│  │ │ 소멸시효 10% 경과     │   │   │
│  │ └──────────────────────┘   │   │
│  │ 독촉 1회 발송 · 읽음 0회   │   │
│  │ [독촉 재발송] [상세]       │   │
│  └─────────────────────────────┘   │
│                                     │
│  🟢 최근 발생                       │
│  ┌─────────────────────────────┐   │
│  │ 바K                         │   │
│  │ ₩400,000 · 2026.02.14 공연 │   │
│  │ D+12 경과 · 독촉 미발송    │   │
│  │ [첫 독촉 보내기] [상세]     │   │
│  └─────────────────────────────┘   │
│                                     │
├─────────────────────────────────────┤
│  🏠    📋    💰    ⚠️    👤       │
└─────────────────────────────────────┘
```

---

## 6. Claude Code 개발 가이드

### 디렉토리 구조

```
gigsafe/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── onboarding/page.tsx
│   │   ├── (musician)/
│   │   │   ├── dashboard/page.tsx        # H-01
│   │   │   ├── contracts/
│   │   │   │   ├── page.tsx              # 계약 목록
│   │   │   │   └── [id]/page.tsx         # 계약 상세
│   │   │   ├── payments/
│   │   │   │   ├── page.tsx              # P-01
│   │   │   │   └── report/page.tsx       # P-04
│   │   │   ├── debts/
│   │   │   │   ├── page.tsx              # D-01
│   │   │   │   └── [id]/page.tsx         # D-02
│   │   │   └── venues/
│   │   │       ├── page.tsx              # R-01
│   │   │       └── [id]/page.tsx         # R-02
│   │   ├── (organizer)/
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── gigs/
│   │   │   │   ├── new/page.tsx          # C-01~03
│   │   │   │   └── [id]/page.tsx
│   │   │   └── payments/page.tsx         # P-02
│   │   ├── contract/
│   │   │   └── confirm/[token]/page.tsx  # C-05 (공개 URL)
│   │   ├── api/
│   │   │   ├── contracts/route.ts
│   │   │   ├── payments/
│   │   │   │   ├── route.ts
│   │   │   │   └── webhook/route.ts      # 토스 웹훅
│   │   │   ├── reminders/route.ts
│   │   │   └── pdf/
│   │   │       ├── contract/route.ts
│   │   │       └── certified-mail/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                           # shadcn 컴포넌트
│   │   ├── contract/
│   │   │   ├── ContractStepper.tsx
│   │   │   ├── MemberPaySplit.tsx
│   │   │   └── ContractPdfPreview.tsx
│   │   ├── payment/
│   │   │   ├── PaymentTimeline.tsx
│   │   │   └── IncomeChart.tsx
│   │   ├── debt/
│   │   │   ├── StatuteCountdown.tsx
│   │   │   └── DebtCard.tsx
│   │   └── layout/
│   │       ├── BottomNav.tsx
│   │       └── Header.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── middleware.ts
│   │   ├── toss/
│   │   │   └── payments.ts
│   │   ├── kakao/
│   │   │   └── alimtalk.ts
│   │   └── pdf/
│   │       ├── contract-template.tsx
│   │       └── certified-mail-template.tsx
│   ├── hooks/
│   │   ├── useContracts.ts
│   │   ├── usePayments.ts
│   │   └── useDebts.ts
│   ├── stores/
│   │   └── contract-form.ts              # Zustand
│   └── types/
│       ├── contract.ts
│       ├── payment.ts
│       ├── reputation.ts
│       └── collection.ts
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── functions/
│       └── reminder-cron/index.ts        # Edge Function
├── public/
│   ├── manifest.json
│   └── icons/
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

### Claude Code 프롬프트 시퀀스

개발 시 다음 순서로 Claude Code에 프롬프트를 입력하세요:

```
# 1단계: 프로젝트 세팅
"Next.js 15 + TypeScript + Tailwind + shadcn/ui 프로젝트를 초기화해줘.
 Supabase 연동하고, 이 SQL 스키마로 마이그레이션 만들어줘. [스키마 붙여넣기]"

# 2단계: 인증
"카카오 소셜 로그인을 Supabase Auth로 구현해줘.
 로그인 후 역할 선택(뮤지션/기획자) 온보딩 페이지 만들어줘."

# 3단계: 계약 폼
"3단계 스텝퍼 폼으로 공연 계약 생성 페이지 만들어줘.
 Zustand로 폼 상태 관리, Zod로 유효성 검증.
 [화면 C-01~03 스펙 붙여넣기]"

# 4단계: PDF 생성
"@react-pdf/renderer로 공연 계약서 PDF 템플릿 만들어줘.
 계약 데이터를 받아서 법적 효력 있는 형태로 렌더링."

# 5단계: 정산
"토스페이먼츠 가상계좌 발급 + 웹훅 연동해줘.
 입금 확인되면 세션 멤버별로 3.3% 원천징수 후 분배금 계산."

# 6단계: 독촉 자동화
"Supabase Edge Function으로 매일 cron job 만들어줘.
 변제기 지난 계약을 찾아서 D+3, D+7, D+14 독촉 알림톡 발송."
```

---

## 7. 수익 모델

| 수익원 | 설명 | 예상 단가 |
|--------|------|-----------|
| 정산 수수료 | 자동 분할 정산 시 총액의 2~3% | 건당 ₩30,000~50,000 |
| 내용증명 대행 | 자동 생성 + 발송 대행 | 건당 ₩5,000~10,000 |
| 프리미엄 구독 | 연간 소득 리포트, 우선 매칭, 광고 제거 | 월 ₩9,900 |
| 업장 프로모션 | S등급 업장 상단 노출 | 월 ₩50,000 |

---

*작성일: 2026.02.26*
*Version: 1.0 MVP*
