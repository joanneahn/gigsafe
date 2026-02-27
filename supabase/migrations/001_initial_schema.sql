-- GigSafe Initial Schema
-- Version: 1.0 MVP

-- 사용자
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kakao_id TEXT UNIQUE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('musician', 'organizer', 'both')),
  instruments TEXT[],
  bank_code TEXT,
  account_number TEXT,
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
  total_pay INTEGER NOT NULL,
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
  statute_expiry DATE NOT NULL,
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
  contract_id UUID REFERENCES contracts(id),
  payment_speed INTEGER CHECK (payment_speed BETWEEN 1 AND 5),
  communication INTEGER CHECK (communication BETWEEN 1 AND 5),
  facility INTEGER CHECK (facility BETWEEN 1 AND 5),
  would_work_again BOOLEAN,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(reviewer_id, contract_id)
);

-- RLS 정책
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE debt_trackers ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminder_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_reviews ENABLE ROW LEVEL SECURITY;

-- Users: 자신의 정보만 조회/수정
CREATE POLICY "users_own" ON users FOR ALL USING (auth.uid() = id);

-- Venues: 모두 조회, 오너만 수정
CREATE POLICY "venues_read" ON venues FOR SELECT USING (true);
CREATE POLICY "venues_write" ON venues FOR ALL USING (auth.uid() = owner_id);

-- Contracts: 참여자만 조회
CREATE POLICY "contracts_participant" ON contracts FOR SELECT
  USING (auth.uid() = organizer_id OR auth.uid() = leader_id);
CREATE POLICY "contracts_insert" ON contracts FOR INSERT
  WITH CHECK (auth.uid() = organizer_id OR auth.uid() = leader_id);
CREATE POLICY "contracts_update" ON contracts FOR UPDATE
  USING (auth.uid() = organizer_id OR auth.uid() = leader_id);

-- Contract members: 계약 참여자 조회
CREATE POLICY "contract_members_select" ON contract_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM contracts c
      WHERE c.id = contract_id
      AND (c.organizer_id = auth.uid() OR c.leader_id = auth.uid())
    )
    OR user_id = auth.uid()
  );

-- Payments: 계약 참여자만
CREATE POLICY "payments_participant" ON payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM contracts c
      WHERE c.id = contract_id
      AND (c.organizer_id = auth.uid() OR c.leader_id = auth.uid())
    )
  );

-- Debt trackers: 채권자만
CREATE POLICY "debt_own" ON debt_trackers FOR ALL USING (auth.uid() = creditor_id);

-- Venue reviews: 모두 조회, 작성자만 수정
CREATE POLICY "reviews_read" ON venue_reviews FOR SELECT USING (true);
CREATE POLICY "reviews_write" ON venue_reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
