export interface PaymentTransaction {
  id: string;
  contract_id: string;
  total_amount: number;
  platform_fee: number;
  deposit_status: 'pending' | 'received' | 'failed';
  virtual_account_number?: string;
  deposited_at?: string;
  created_at: string;
  distributions?: PaymentDistribution[];
}

export interface PaymentDistribution {
  id: string;
  payment_id: string;
  member_id: string;
  member_name?: string;
  instrument?: string;
  gross_amount: number;
  tax_rate: number;
  tax_amount: number;
  net_amount: number;
  transfer_status: 'pending' | 'processing' | 'completed' | 'failed';
  transferred_at?: string;
  receipt_url?: string;
}

export interface MonthlyIncome {
  month: string; // "YYYY-MM"
  label: string; // "3월"
  total: number;
  net: number;
  gig_count: number;
}
