import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import { Pool } from "pg";
import { DEFAULT_STORE } from "./seed-data";
import type {
  Booking,
  ContactMessage,
  DatabaseStore,
  Offer,
  Review,
  ServiceItem,
  SiteSettings,
  Therapist,
} from "./types";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "sukun-spa-data")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

let memoryStore: DatabaseStore | null = null;

let pgPool: Pool | null = null;
function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  if (!pgPool) {
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    });
  }
  return pgPool;
}

// ============================================================================
// Local JSON Store Helpers (used automatically when DATABASE_URL is not set)
// ============================================================================
let writeLock: Promise<void> = Promise.resolve();

async function readLocalStore(): Promise<DatabaseStore> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as DatabaseStore;
    memoryStore = parsed;
    return parsed;
  } catch {
    if (!memoryStore) {
      memoryStore = structuredClone(DEFAULT_STORE);
    }
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(
        STORE_PATH,
        JSON.stringify(memoryStore, null, 2),
        "utf-8"
      );
    } catch {
      // Ignore write errors on read-only environments; memoryStore still serves data
    }
    return memoryStore;
  }
}

async function mutateLocalStore<T>(
  fn: (store: DatabaseStore) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const run = async () => {
    const store = await readLocalStore();
    result = await fn(store);
    memoryStore = store;
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
    } catch {
      // Ignore write errors on read-only environments
    }
  };
  writeLock = writeLock.then(run, run);
  await writeLock;
  return result;
}

// ============================================================================
// Unified Repository Functions
// ============================================================================

export async function getSettings(): Promise<SiteSettings> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.settings;
  }
  const res = await pool.query(
    "SELECT * FROM site_settings WHERE id = 'default' LIMIT 1"
  );
  if (res.rows[0]) {
    const r = res.rows[0];
    return {
      ...r,
      holidays: Array.isArray(r.holidays) ? r.holidays : [],
    };
  }
  return DEFAULT_STORE.settings;
}

export async function updateSettings(
  partial: Partial<SiteSettings>
): Promise<SiteSettings> {
  const pool = getPool();
  if (!pool) {
    return mutateLocalStore((store) => {
      store.settings = { ...store.settings, ...partial, id: "default" };
      return store.settings;
    });
  }
  const current = await getSettings();
  const next = { ...current, ...partial };
  await pool.query(
    `UPDATE site_settings SET
      spa_name=$1, tagline=$2, sub_tagline=$3, phone=$4, phone_tel=$5,
      whatsapp_number=$6, email=$7, address=$8, map_embed_url=$9,
      timings_label=$10, open_hour=$11, close_hour=$12,
      slot_interval_minutes=$13, max_concurrent_therapists=$14,
      holidays=$15, updated_at=NOW()
     WHERE id='default'`,
    [
      next.spa_name,
      next.tagline,
      next.sub_tagline,
      next.phone,
      next.phone_tel,
      next.whatsapp_number,
      next.email,
      next.address,
      next.map_embed_url,
      next.timings_label,
      next.open_hour,
      next.close_hour,
      next.slot_interval_minutes,
      next.max_concurrent_therapists,
      JSON.stringify(next.holidays || []),
    ]
  );
  return next;
}

export async function getServices(
  includeInactive = false
): Promise<ServiceItem[]> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.services
      .filter((s) => includeInactive || s.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  const q = includeInactive
    ? "SELECT * FROM services ORDER BY sort_order ASC"
    : "SELECT * FROM services WHERE is_active = TRUE ORDER BY sort_order ASC";
  const res = await pool.query(q);
  return res.rows;
}

export async function upsertService(
  input: Partial<ServiceItem> & { name: string }
): Promise<ServiceItem> {
  const pool = getPool();
  const id = input.id || crypto.randomUUID();
  const slug =
    input.slug ||
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  if (!pool) {
    return mutateLocalStore((store) => {
      const idx = store.services.findIndex((s) => s.id === id);
      const item: ServiceItem = {
        id,
        slug,
        name: input.name,
        short_description: input.short_description || "",
        full_description: input.full_description || input.short_description || "",
        icon: input.icon || "sparkles",
        benefits: input.benefits || [],
        durations: input.durations || [
          { minutes: 30, price: 1499 },
          { minutes: 60, price: 2499 },
          { minutes: 90, price: 3499 },
        ],
        image_url: input.image_url || "/images/therapy-room.png",
        is_active: input.is_active ?? true,
        sort_order: input.sort_order ?? store.services.length + 1,
      };
      if (idx >= 0) {
        store.services[idx] = { ...store.services[idx], ...input, id, slug };
        return store.services[idx];
      }
      store.services.push(item);
      return item;
    });
  }

  const res = await pool.query(
    `INSERT INTO services (id, slug, name, short_description, full_description, icon, benefits, durations, image_url, is_active, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     ON CONFLICT (id) DO UPDATE SET
       slug=EXCLUDED.slug, name=EXCLUDED.name, short_description=EXCLUDED.short_description,
       full_description=EXCLUDED.full_description, icon=EXCLUDED.icon,
       benefits=EXCLUDED.benefits, durations=EXCLUDED.durations,
       image_url=EXCLUDED.image_url, is_active=EXCLUDED.is_active,
       sort_order=EXCLUDED.sort_order, updated_at=NOW()
     RETURNING *`,
    [
      id,
      slug,
      input.name,
      input.short_description || "",
      input.full_description || input.short_description || "",
      input.icon || "sparkles",
      JSON.stringify(input.benefits || []),
      JSON.stringify(input.durations || []),
      input.image_url || "/images/therapy-room.png",
      input.is_active ?? true,
      input.sort_order ?? 99,
    ]
  );
  return res.rows[0];
}

export async function deleteService(id: string): Promise<void> {
  const pool = getPool();
  if (!pool) {
    await mutateLocalStore((store) => {
      store.services = store.services.filter((s) => s.id !== id);
    });
    return;
  }
  await pool.query("DELETE FROM services WHERE id = $1", [id]);
}

export async function getOffers(includeInactive = false): Promise<Offer[]> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.offers.filter((o) => includeInactive || o.is_active);
  }
  const q = includeInactive
    ? "SELECT * FROM offers ORDER BY created_at DESC"
    : "SELECT * FROM offers WHERE is_active = TRUE ORDER BY created_at DESC";
  const res = await pool.query(q);
  return res.rows.map((r) => ({
    ...r,
    expires_at: r.expires_at
      ? new Date(r.expires_at).toISOString().slice(0, 10)
      : null,
  }));
}

export async function upsertOffer(
  input: Partial<Offer> & { title: string; coupon_code: string }
): Promise<Offer> {
  const pool = getPool();
  const id = input.id || crypto.randomUUID();
  if (!pool) {
    return mutateLocalStore((store) => {
      const idx = store.offers.findIndex((o) => o.id === id);
      const item: Offer = {
        id,
        title: input.title,
        subtitle: input.subtitle || "",
        coupon_code: input.coupon_code.toUpperCase(),
        discount_percent: Number(input.discount_percent ?? 15),
        is_active: input.is_active ?? true,
        auto_apply: input.auto_apply ?? true,
        expires_at: input.expires_at || null,
      };
      if (idx >= 0) {
        store.offers[idx] = { ...store.offers[idx], ...item };
        return store.offers[idx];
      }
      store.offers.unshift(item);
      return item;
    });
  }
  const res = await pool.query(
    `INSERT INTO offers (id, title, subtitle, coupon_code, discount_percent, is_active, auto_apply, expires_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     ON CONFLICT (id) DO UPDATE SET
       title=EXCLUDED.title, subtitle=EXCLUDED.subtitle, coupon_code=EXCLUDED.coupon_code,
       discount_percent=EXCLUDED.discount_percent, is_active=EXCLUDED.is_active,
       auto_apply=EXCLUDED.auto_apply, expires_at=EXCLUDED.expires_at, updated_at=NOW()
     RETURNING *`,
    [
      id,
      input.title,
      input.subtitle || "",
      input.coupon_code.toUpperCase(),
      Number(input.discount_percent ?? 15),
      input.is_active ?? true,
      input.auto_apply ?? true,
      input.expires_at || null,
    ]
  );
  return res.rows[0];
}

export async function deleteOffer(id: string): Promise<void> {
  const pool = getPool();
  if (!pool) {
    await mutateLocalStore((store) => {
      store.offers = store.offers.filter((o) => o.id !== id);
    });
    return;
  }
  await pool.query("DELETE FROM offers WHERE id = $1", [id]);
}

export async function getTherapists(): Promise<Therapist[]> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.therapists;
  }
  const res = await pool.query("SELECT * FROM therapists ORDER BY created_at ASC");
  return res.rows;
}

export async function upsertTherapist(
  input: Partial<Therapist> & { name: string }
): Promise<Therapist> {
  const pool = getPool();
  const id = input.id || crypto.randomUUID();
  if (!pool) {
    return mutateLocalStore((store) => {
      const idx = store.therapists.findIndex((t) => t.id === id);
      const item: Therapist = {
        id,
        name: input.name,
        specialty: input.specialty || "Wellness Therapist",
        is_available: input.is_available ?? true,
        off_days: input.off_days || [],
      };
      if (idx >= 0) {
        store.therapists[idx] = { ...store.therapists[idx], ...item };
        return store.therapists[idx];
      }
      store.therapists.push(item);
      return item;
    });
  }
  const res = await pool.query(
    `INSERT INTO therapists (id, name, specialty, is_available, off_days)
     VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (id) DO UPDATE SET
       name=EXCLUDED.name, specialty=EXCLUDED.specialty,
       is_available=EXCLUDED.is_available, off_days=EXCLUDED.off_days
     RETURNING *`,
    [
      id,
      input.name,
      input.specialty || "Wellness Therapist",
      input.is_available ?? true,
      JSON.stringify(input.off_days || []),
    ]
  );
  return res.rows[0];
}

export async function deleteTherapist(id: string): Promise<void> {
  const pool = getPool();
  if (!pool) {
    await mutateLocalStore((store) => {
      store.therapists = store.therapists.filter((t) => t.id !== id);
    });
    return;
  }
  await pool.query("DELETE FROM therapists WHERE id = $1", [id]);
}

export async function getBookings(): Promise<Booking[]> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return [...store.bookings].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }
  const res = await pool.query(
    "SELECT * FROM bookings ORDER BY booking_date DESC, time_slot DESC"
  );
  return res.rows.map((r) => ({
    ...r,
    booking_date:
      r.booking_date instanceof Date
        ? r.booking_date.toISOString().slice(0, 10)
        : String(r.booking_date).slice(0, 10),
  }));
}

export async function getBookingByToken(
  token: string
): Promise<Booking | null> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.bookings.find((b) => b.manage_token === token) || null;
  }
  const res = await pool.query(
    "SELECT * FROM bookings WHERE manage_token = $1 LIMIT 1",
    [token]
  );
  if (!res.rows[0]) return null;
  const r = res.rows[0];
  return {
    ...r,
    booking_date:
      r.booking_date instanceof Date
        ? r.booking_date.toISOString().slice(0, 10)
        : String(r.booking_date).slice(0, 10),
  };
}

export async function getBookingById(id: string): Promise<Booking | null> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.bookings.find((b) => b.id === id) || null;
  }
  const res = await pool.query("SELECT * FROM bookings WHERE id = $1 LIMIT 1", [
    id,
  ]);
  if (!res.rows[0]) return null;
  const r = res.rows[0];
  return {
    ...r,
    booking_date:
      r.booking_date instanceof Date
        ? r.booking_date.toISOString().slice(0, 10)
        : String(r.booking_date).slice(0, 10),
  };
}

export async function createBooking(booking: Booking): Promise<Booking> {
  const pool = getPool();
  if (!pool) {
    return mutateLocalStore((store) => {
      store.bookings.unshift(booking);
      return booking;
    });
  }
  const res = await pool.query(
    `INSERT INTO bookings (
      id, booking_code, manage_token, customer_name, customer_phone, customer_email,
      service_id, service_name, duration_minutes, booking_date, time_slot,
      base_price, discount_amount, final_price, coupon_code, notes, status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
    RETURNING *`,
    [
      booking.id,
      booking.booking_code,
      booking.manage_token,
      booking.customer_name,
      booking.customer_phone,
      booking.customer_email,
      booking.service_id,
      booking.service_name,
      booking.duration_minutes,
      booking.booking_date,
      booking.time_slot,
      booking.base_price,
      booking.discount_amount,
      booking.final_price,
      booking.coupon_code,
      booking.notes,
      booking.status,
    ]
  );
  return {
    ...res.rows[0],
    booking_date: String(res.rows[0].booking_date).slice(0, 10),
  };
}

export async function updateBooking(
  id: string,
  partial: Partial<Booking>
): Promise<Booking | null> {
  const pool = getPool();
  if (!pool) {
    return mutateLocalStore((store) => {
      const idx = store.bookings.findIndex((b) => b.id === id);
      if (idx < 0) return null;
      store.bookings[idx] = {
        ...store.bookings[idx],
        ...partial,
        updated_at: new Date().toISOString(),
      };
      return store.bookings[idx];
    });
  }
  const current = await getBookingById(id);
  if (!current) return null;
  const next = { ...current, ...partial };
  await pool.query(
    `UPDATE bookings SET
      booking_date=$1, time_slot=$2, status=$3,
      reminder_24h_sent=$4, reminder_2h_sent=$5, review_requested=$6,
      notes=$7, updated_at=NOW()
     WHERE id=$8`,
    [
      next.booking_date,
      next.time_slot,
      next.status,
      next.reminder_24h_sent,
      next.reminder_2h_sent,
      next.review_requested,
      next.notes,
      id,
    ]
  );
  return next;
}

export async function getReviews(approvedOnly = true): Promise<Review[]> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.reviews
      .filter((r) => !approvedOnly || r.is_approved)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const q = approvedOnly
    ? "SELECT * FROM reviews WHERE is_approved = TRUE ORDER BY created_at DESC"
    : "SELECT * FROM reviews ORDER BY created_at DESC";
  const res = await pool.query(q);
  return res.rows;
}

export async function createReview(review: Review): Promise<Review> {
  const pool = getPool();
  if (!pool) {
    return mutateLocalStore((store) => {
      store.reviews.unshift(review);
      return review;
    });
  }
  const res = await pool.query(
    `INSERT INTO reviews (id, booking_id, customer_name, service_name, rating, comment, is_approved)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [
      review.id,
      review.booking_id,
      review.customer_name,
      review.service_name,
      review.rating,
      review.comment,
      review.is_approved,
    ]
  );
  return res.rows[0];
}

export async function updateReview(
  id: string,
  partial: Partial<Review>
): Promise<Review | null> {
  const pool = getPool();
  if (!pool) {
    return mutateLocalStore((store) => {
      const idx = store.reviews.findIndex((r) => r.id === id);
      if (idx < 0) return null;
      store.reviews[idx] = { ...store.reviews[idx], ...partial };
      return store.reviews[idx];
    });
  }
  const res = await pool.query(
    "UPDATE reviews SET is_approved = $1 WHERE id = $2 RETURNING *",
    [partial.is_approved ?? false, id]
  );
  return res.rows[0] || null;
}

export async function deleteReview(id: string): Promise<void> {
  const pool = getPool();
  if (!pool) {
    await mutateLocalStore((store) => {
      store.reviews = store.reviews.filter((r) => r.id !== id);
    });
    return;
  }
  await pool.query("DELETE FROM reviews WHERE id = $1", [id]);
}

export async function createContactMessage(
  msg: ContactMessage
): Promise<ContactMessage> {
  const pool = getPool();
  if (!pool) {
    return mutateLocalStore((store) => {
      store.contact_messages.unshift(msg);
      return msg;
    });
  }
  const res = await pool.query(
    `INSERT INTO contact_messages (id, name, phone, email, message)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [msg.id, msg.name, msg.phone, msg.email, msg.message]
  );
  return res.rows[0];
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  const pool = getPool();
  if (!pool) {
    const store = await readLocalStore();
    return store.contact_messages;
  }
  const res = await pool.query(
    "SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100"
  );
  return res.rows;
}
