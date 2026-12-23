-- ==============================================================================
-- SUKUN SPA — POSTGRESQL / SUPABASE SCHEMA
-- Run this in Supabase SQL Editor or any PostgreSQL 15+ database.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Site Settings (singleton row id = 'default')
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  spa_name TEXT NOT NULL DEFAULT 'B2B Massage Spa Paharganj',
  tagline TEXT NOT NULL DEFAULT 'Relax • Rejuvenate • Revive',
  sub_tagline TEXT NOT NULL DEFAULT '4.9★ Rated Luxury Spa & Wellness Centre in Paharganj, New Delhi — Open 24 Hours',
  phone TEXT NOT NULL DEFAULT '+91 73033 71420',
  phone_tel TEXT NOT NULL DEFAULT '+917303371420',
  whatsapp_number TEXT NOT NULL DEFAULT '917303371420',
  email TEXT NOT NULL DEFAULT 'concierge@b2bmassagespa.in',
  address TEXT NOT NULL DEFAULT '3484, Sang Trashan Marg, Ratan Lal Market, Kaseru Walan, Paharganj, New Delhi, Delhi 110055',
  map_embed_url TEXT NOT NULL DEFAULT 'https://www.google.com/maps?q=B2B+Massage+Spa+Paharganj+3484+Sang+Trashan+Marg+Paharganj+New+Delhi+110055&output=embed',
  timings_label TEXT NOT NULL DEFAULT 'Open 24 Hours • All Days',
  open_hour INTEGER NOT NULL DEFAULT 0,
  close_hour INTEGER NOT NULL DEFAULT 24,
  slot_interval_minutes INTEGER NOT NULL DEFAULT 30,
  max_concurrent_therapists INTEGER NOT NULL DEFAULT 3,
  holidays JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Services
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'sparkles',
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  durations JSONB NOT NULL DEFAULT '[{"minutes":30,"price":1499},{"minutes":60,"price":2499},{"minutes":90,"price":3499}]'::jsonb,
  image_url TEXT NOT NULL DEFAULT '/images/massage-oil.png',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Special Offers / Coupons
CREATE TABLE IF NOT EXISTS offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  coupon_code TEXT UNIQUE NOT NULL,
  discount_percent INTEGER NOT NULL DEFAULT 15,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  auto_apply BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Therapists (for capacity & availability)
CREATE TABLE IF NOT EXISTS therapists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  off_days JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL,
  manage_token TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  booking_date DATE NOT NULL,
  time_slot TEXT NOT NULL, -- "HH:MM" 24h format e.g. "14:00"
  base_price INTEGER NOT NULL,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  final_price INTEGER NOT NULL,
  coupon_code TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  reminder_24h_sent BOOLEAN NOT NULL DEFAULT FALSE,
  reminder_2h_sent BOOLEAN NOT NULL DEFAULT FALSE,
  review_requested BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_date_slot ON bookings(booking_date, time_slot);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_manage_token ON bookings(manage_token);

-- 6. Reviews / Testimonials
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  service_name TEXT NOT NULL DEFAULT 'Wellness Session',
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Contact Inquiries
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
