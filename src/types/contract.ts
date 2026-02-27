export type ContractStatus = 'draft' | 'pending' | 'accepted' | 'completed' | 'disputed' | 'cancelled';

export interface GigContract {
  id: string;
  status: ContractStatus;
  organizer_id: string;
  leader_id: string;
  venue_id: string;
  venue_name: string;
  venue_address?: string;
  gig_title: string;
  gig_date: string; // ISO date string
  set_start_time: string; // "HH:MM"
  set_end_time: string;
  set_count: number;
  total_pay: number;
  payment_due_date: string;
  payment_method: 'platform_escrow' | 'direct_transfer';
  free_cancel_days: number;
  penalty_rate: number;
  notes?: string;
  contract_pdf_url?: string;
  kakao_confirmed: boolean;
  members: SessionMember[];
  created_at: string;
  accepted_at?: string;
  completed_at?: string;
}

export interface SessionMember {
  id: string;
  contract_id: string;
  user_id: string;
  name: string;
  instrument: string;
  pay_amount: number;
  bank_code?: string;
  account_number?: string;
  tax_type: '3.3' | '8.8' | 'none';
  status: 'pending' | 'confirmed' | 'declined';
  confirmed_at?: string;
}

export interface ContractFormData {
  // Step 1
  gig_title: string;
  venue_id: string;
  venue_name: string;
  gig_date: string;
  set_start_time: string;
  set_end_time: string;
  set_count: number;
  // Step 2
  total_pay: number;
  members: SessionMemberForm[];
  // Step 3
  payment_due_date: string;
  payment_due_option: 'same_day' | '3_days' | '7_days' | 'custom';
  free_cancel_days: number;
  penalty_rate: number;
  notes?: string;
}

export interface SessionMemberForm {
  user_id?: string;
  name: string;
  instrument: string;
  pay_amount: number;
  tax_type: '3.3' | '8.8' | 'none';
  role?: string;
}
