export interface ServiceDuration {
  minutes: number;
  price: number;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  full_description: string;
  icon: string;
  benefits: string[];
  durations: ServiceDuration[];
  image_url: string;
  is_active: boolean;
  sort_order: number;
}

export interface SiteSettings {
  id: string;
  spa_name: string;
  tagline: string;
  sub_tagline: string;
  phone: string;
  phone_tel: string;
  whatsapp_number: string;
  email: string;
  address: string;
  map_embed_url: string;
  timings_label: string;
  open_hour: number;
  close_hour: number;
  slot_interval_minutes: number;
  max_concurrent_therapists: number;
  holidays: string[]; // YYYY-MM-DD
}

export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  coupon_code: string;
  discount_percent: number;
  is_active: boolean;
  auto_apply: boolean;
  expires_at: string | null; // YYYY-MM-DD
}

export interface Therapist {
  id: string;
  name: string;
  specialty: string;
  is_available: boolean;
  off_days: number[]; // 0 (Sun) - 6 (Sat)
}

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Booking {
  id: string;
  booking_code: string;
  manage_token: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  service_id: string | null;
  service_name: string;
  duration_minutes: number;
  booking_date: string; // YYYY-MM-DD
  time_slot: string; // HH:MM
  base_price: number;
  discount_amount: number;
  final_price: number;
  coupon_code: string | null;
  notes: string | null;
  status: BookingStatus;
  reminder_24h_sent: boolean;
  reminder_2h_sent: boolean;
  review_requested: boolean;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  booking_id: string | null;
  customer_name: string;
  service_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  created_at: string;
}

export interface DatabaseStore {
  settings: SiteSettings;
  services: ServiceItem[];
  offers: Offer[];
  therapists: Therapist[];
  bookings: Booking[];
  reviews: Review[];
  contact_messages: ContactMessage[];
}
