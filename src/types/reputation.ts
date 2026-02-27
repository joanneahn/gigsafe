export type TrustGrade = 'S' | 'A' | 'B' | 'C' | 'F';
export type VenueBadge = 'fast_payer' | 'verified' | 'repeat_offender' | 'caution';

export interface Venue {
  id: string;
  owner_id?: string;
  name: string;
  address?: string;
  category?: 'jazz_bar' | 'live_bar' | 'hotel' | 'festival' | 'corporate' | 'other';
  trust_grade: TrustGrade;
  on_time_rate: number;
  avg_payment_delay_days?: number;
  total_gigs: number;
  dispute_count?: number;
  badges?: VenueBadge[];
  reviews?: VenueReview[];
  created_at: string;
}

export interface VenueReview {
  id: string;
  venue_id: string;
  reviewer_id: string;
  reviewer_name?: string;
  contract_id: string;
  scores: {
    payment_speed: 1 | 2 | 3 | 4 | 5;
    communication: 1 | 2 | 3 | 4 | 5;
    facility: 1 | 2 | 3 | 4 | 5;
    would_work_again: boolean;
  };
  comment?: string;
  created_at: string;
}
