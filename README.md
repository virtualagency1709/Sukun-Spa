# Sukun Spa — Luxury Spa & Automated Booking Platform

A complete, production-ready Next.js (App Router) + Tailwind CSS + Framer Motion + PostgreSQL (Supabase) platform for a luxury spa & wellness center in Delhi.

---

## 1. Project Structure

```text
sukun-spa/
├── public/images/              # Logo (logo.png) & luxury spa photography
├── supabase/
│   ├── schema.sql              # PostgreSQL / Supabase table definitions
│   └── seed.sql                # All 8 services, default offer, therapists & reviews
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/          # JWT-protected admin endpoints (bookings, CSV, services, offers, therapists, reviews, settings)
│   │   │   ├── availability/   # Real-time slot availability engine (IST)
│   │   │   ├── bookings/       # Booking creation + token-based reschedule/cancel
│   │   │   ├── contact/        # Rate-limited contact form + owner email
│   │   │   ├── cron/reminders/ # 24h & 2h appointment reminders + post-visit review requests
│   │   │   ├── public/         # Bootstrap endpoint
│   │   │   └── reviews/        # Guest review submission & approved list
│   │   ├── about/              # About Us page
│   │   ├── admin/              # Password-protected Admin Dashboard
│   │   ├── book/               # Online Booking page
│   │   ├── booking/manage/[token]/ # Customer self-service reschedule/cancel portal
│   │   ├── contact/            # Map, timings, phone, WhatsApp & inquiry form
│   │   ├── gallery/            # Sanctuary photo tour
│   │   ├── privacy/            # Privacy Policy
│   │   ├── services/           # All 8 services + detail modal
│   │   ├── terms/              # Terms & Conditions
│   │   ├── globals.css         # Deep black (#0d0d0d) & gold (#C9A227) theme
│   │   ├── layout.tsx          # SEO metadata, LocalBusiness JSON-LD, fonts
│   │   ├── page.tsx            # Home page
│   │   ├── robots.ts           # robots.txt
│   │   └── sitemap.ts          # sitemap.xml
│   ├── components/             # Header, Footer, Floating WhatsApp/Call, BookingWidget, HomeClient, Modals
│   └── lib/
│       ├── db.ts               # Dual-mode PostgreSQL (pg) + local JSON fallback (data/store.json)
│       ├── notifications.ts    # WhatsApp Cloud API / Twilio + Resend / Nodemailer SMTP
│       ├── security.ts         # JWT auth (jose), bcrypt, rate limiting, sanitization, CSRF
│       ├── seed-data.ts        # Initial seed data
│       ├── slots.ts            # Real-time IST slot & double-booking prevention engine
│       └── types.ts            # TypeScript interfaces
├── .env.example                # Environment variables template
└── vercel.json                 # Vercel Cron schedule (runs every 15 mins)
```

---

## 2. Local Setup & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env.local`:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   - **Quick Local Mode:** Leave `DATABASE_URL` empty to automatically use `data/store.json` (zero setup required).
   - **PostgreSQL / Supabase Mode:** Set `DATABASE_URL` to your Supabase connection string, then run `supabase/schema.sql` and `supabase/seed.sql` in the Supabase SQL Editor.
3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## 3. Connecting WhatsApp & Email Automation

### A. Meta WhatsApp Cloud API (Recommended)
1. Create an app at [developers.facebook.com](https://developers.facebook.com) and add the **WhatsApp** product.
2. Copy your **Phone Number ID** and **Permanent Access Token**.
3. Set in `.env.local` / Vercel:
   ```env
   WHATSAPP_PROVIDER=meta
   WHATSAPP_ACCESS_TOKEN=your_meta_token
   WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
   ```

### B. Twilio WhatsApp (Alternative)
Set `WHATSAPP_PROVIDER=twilio` along with `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_WHATSAPP_FROM`.

### C. Email (Resend or Gmail SMTP)
- **Resend:** Set `RESEND_API_KEY=re_...`
- **Gmail SMTP:** Enable 2FA on Gmail, create an App Password, and set `SMTP_USER` and `SMTP_PASS`.

---

## 4. Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in [vercel.com](https://vercel.com).
3. Add all environment variables from `.env.example` (including `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CRON_SECRET`, WhatsApp, and Email keys).
4. `vercel.json` automatically configures Vercel Cron to hit `/api/cron/reminders` every 15 minutes for 24-hour/2-hour reminders and post-visit review requests.

---

## 5. How the Owner Edits Content (Admin Panel)

1. Visit `/admin` (or click **Admin Dashboard** in the footer).
2. Sign in with `ADMIN_EMAIL` (default: `admin@sukunspa.in`) and `ADMIN_PASSWORD` (default in `.env.example`: `SukunAdmin@2026`).
3. From the dashboard you can:
   - **Analytics:** View revenue, today's sessions, service breakdown, trigger reminders manually, or **Export CSV**.
   - **Bookings:** Switch between List & Date-Grouped Calendar views; Confirm, Complete (auto-sends review request), or Cancel bookings.
   - **Services & Prices:** Edit any of the 8 services' names, descriptions, 30/60/90 min prices, or toggle active status.
   - **Offers & Coupons:** Edit the `"Complete Relaxation for Body & Mind"` banner, coupon code, discount %, expiry date, and auto-apply toggle.
   - **Therapists:** Toggle therapist availability to dynamically adjust concurrent booking capacity.
   - **Reviews:** Approve or hide guest-submitted testimonials before they appear publicly.
   - **Hours & Site:** Update Spa Name, Phone, Address, Opening/Closing Hours, and Holidays (`YYYY-MM-DD`).
