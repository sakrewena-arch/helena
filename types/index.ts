export interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category_id: string;
  image_url: string;
  media_type: 'image' | 'video';
  date: string;
  visible: boolean;
  sort_order: number;
  created_at: string;
  category?: GalleryCategory;
}

export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface ValidationRequest {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  platform: '1xbet' | 'betwinner';
  player_id: string;
  username: string;
  registration_date: string;
  screenshot_url: string | null;
  comment: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface AccessToken {
  id: string;
  token: string;
  request_id: string;
  email: string;
  expires_at: string;
  is_used: boolean;
  created_at: string;
}

export interface PartnerLink {
  id: string;
  platform: string;
  url: string;
  promo_code: string;
  created_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: string;
  created_at: string;
}

export interface BonusItem {
  id: string;
  text: string;
  visible: boolean;
  sort_order: number;
}

export interface AdminLog {
  id: string;
  action: string;
  admin_email: string;
  details: string | null;
  created_at: string;
}

export interface DashboardStats {
  total_visitors: number;
  total_requests: number;
  approved_requests: number;
  rejected_requests: number;
  total_photos: number;
  today_visits: number;
  month_visits: number;
}

export interface ValidationFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  platform: '1xbet' | 'betwinner';
  player_id: string;
  username: string;
  registration_date: string;
  screenshot: File | null;
  comment: string;
}