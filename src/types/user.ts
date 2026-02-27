export type UserRole = 'musician' | 'organizer' | 'both';

export interface User {
  id: string;
  kakao_id?: string;
  name: string;
  email?: string;
  phone?: string;
  role: UserRole;
  instruments?: string[];
  bank_code?: string;
  account_number?: string;
  profile_image_url?: string;
  created_at: string;
}
