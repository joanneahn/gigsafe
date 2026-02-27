export type DebtStatus = 'overdue' | 'reminded' | 'legal_notice' | 'resolved' | 'expired';

export interface DebtTracker {
  id: string;
  contract_id: string;
  creditor_id: string;
  debtor_id: string;
  venue_name: string;
  gig_date: string;
  amount_owed: number;
  due_date: string;
  statute_expiry: string;
  days_remaining: number;
  days_elapsed: number;
  status: DebtStatus;
  reminders: ReminderLog[];
  legal_actions: {
    certified_mail_sent: boolean;
    certified_mail_date?: string;
    small_claims_filed: boolean;
    small_claims_date?: string;
  };
  created_at: string;
}

export interface ReminderLog {
  id: string;
  debt_tracker_id: string;
  sent_at: string;
  type: 'auto_kakao' | 'auto_sms' | 'manual' | 'certified_mail';
  message_preview: string;
  delivery_status: 'sent' | 'delivered' | 'read';
}
