import type { DatabaseStore } from "./types";

export const ALL_SPA_OFFERINGS = [
  "Massage spa",
  "Body waxing",
  "Couples massage",
  "Facials",
  "Group bookings",
  "Jacuzzis",
  "Lotion treatments",
  "Manicure",
  "Massage",
  "Mud treatments",
  "Oil treatments",
  "Online spa booking",
  "Pedicure",
  "Private suites",
  "Salt treatments",
  "Saunas",
  "Tanning",
  "Body wraps",
  "Ice pools",
  "Spa",
  "Body scrub",
  "Chemical peels",
  "Float therapy",
  "Hydrotherapy",
  "Infra-red sauna",
  "Massage therapy",
  "Spa packages",
  "Spa parties",
  "Wellness Centre",
  "Spa services",
];

export const DEFAULT_STORE: DatabaseStore = {
  settings: {
    id: "default",
    spa_name: "B2B Massage Spa Paharganj",
    tagline: "Relax • Rejuvenate • Revive",
    sub_tagline:
      "4.9★ Rated Luxury Spa & Wellness Centre in Paharganj, New Delhi — Open 24 Hours",
    phone: "+91 78275 43793",
    phone_tel: "+917827543793",
    whatsapp_number: "917827543793",
    email: "concierge@b2bmassagespa.in",
    address:
      "3484, Sang Trashan Marg, Ratan Lal Market, Kaseru Walan, Paharganj, New Delhi, Delhi 110055",
    map_embed_url:
      "https://www.google.com/maps?q=B2B+Massage+Spa+Paharganj+3484+Sang+Trashan+Marg+Paharganj+New+Delhi+110055&output=embed",
    timings_label: "Open 24 Hours • All Days",
    open_hour: 0,
    close_hour: 24,
    slot_interval_minutes: 30,
    max_concurrent_therapists: 4,
    holidays: [],
  },
  services: [
    {
      id: "11111111-1111-4111-8111-111111111101",
      slug: "massage-therapy",
      name: "Signature Massage Therapy",
      short_description:
        "Bespoke full-body massage spa ritual tailored to melt away tension and restore vitality.",
      full_description:
        "Our signature massage therapy combines rhythmic palm strokes, deep myofascial release, and warm botanical oils in serene private suites to relieve stiffness, boost circulation, and calm the mind.",
      icon: "sparkles",
      benefits: [
        "Relieves full-body muscular tension",
        "Improves blood circulation",
        "Private candlelit suites",
      ],
      durations: [
        { minutes: 30, price: 1499 },
        { minutes: 60, price: 2499 },
        { minutes: 90, price: 3499 },
      ],
      image_url: "/images/therapy-room.jpg",
      is_active: true,
      sort_order: 1,
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      slug: "couples-massage",
      name: "Couples Massage & Private Suites",
      short_description:
        "Side-by-side luxury massage in an intimate private suite with aromatic candlelight.",
      full_description:
        "Share an unhurried sanctuary experience with synchronized full-body massage therapy, warm aromatic oils, and access to private suite amenities designed for two.",
      icon: "feather",
      benefits: [
        "Dedicated private couples suite",
        "Synchronized two-therapist ritual",
        "Complimentary herbal infusions",
      ],
      durations: [
        { minutes: 60, price: 4499 },
        { minutes: 90, price: 5999 },
        { minutes: 120, price: 7499 },
      ],
      image_url: "/images/hero-spa.jpg",
      is_active: true,
      sort_order: 2,
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      slug: "oil-lotion-treatments",
      name: "Oil & Lotion Treatments",
      short_description:
        "Warm therapeutic essential oil and rich botanical lotion treatments for deep skin nourishment.",
      full_description:
        "Choose between cold-pressed warm aromatic oils or hydrating silk-protein lotions massaged deeply into tired muscles to leave skin luminous and deeply relaxed.",
      icon: "droplets",
      benefits: [
        "Deeply hydrates & nourishes skin",
        "Aromatic stress relief",
        "Warm stone & oil infusion",
      ],
      durations: [
        { minutes: 30, price: 1399 },
        { minutes: 60, price: 2299 },
        { minutes: 90, price: 3299 },
      ],
      image_url: "/images/massage-oil.jpg",
      is_active: true,
      sort_order: 3,
    },
    {
      id: "11111111-1111-4111-8111-111111111104",
      slug: "hydrotherapy-jacuzzis",
      name: "Hydrotherapy & Jacuzzis",
      short_description:
        "Therapeutic warm water jets, Jacuzzis, and float therapy for weightless muscular recovery.",
      full_description:
        "Immerse in mineral-rich hydrotherapy Jacuzzis and soothing float therapy designed to decompress joints, ease chronic soreness, and quiet the nervous system.",
      icon: "wind",
      benefits: [
        "Weightless joint decompression",
        "Stimulates lymphatic drainage",
        "Deep hydro-jet muscle relief",
      ],
      durations: [
        { minutes: 30, price: 1499 },
        { minutes: 60, price: 2499 },
        { minutes: 90, price: 3499 },
      ],
      image_url: "/images/ambience-lounge.jpg",
      is_active: true,
      sort_order: 4,
    },
    {
      id: "11111111-1111-4111-8111-111111111105",
      slug: "saunas-ice-pools",
      name: "Saunas, Infra-Red Sauna & Ice Pools",
      short_description:
        "Contrast thermal wellness combining traditional & infra-red saunas with invigorating ice pools.",
      full_description:
        "Alternate between gentle radiant infra-red sauna heat, classic steam saunas, and crisp ice pool plunges to accelerate athletic recovery, detoxify, and boost immunity.",
      icon: "flame",
      benefits: [
        "Infra-red & traditional sauna",
        "Contrast ice pool recovery",
        "Boosts circulation & detox",
      ],
      durations: [
        { minutes: 30, price: 1299 },
        { minutes: 60, price: 2199 },
        { minutes: 90, price: 2999 },
      ],
      image_url: "/images/hero-spa.jpg",
      is_active: true,
      sort_order: 5,
    },
    {
      id: "11111111-1111-4111-8111-111111111106",
      slug: "body-scrub-wraps-mud-salt",
      name: "Body Scrub, Wraps, Mud & Salt Treatments",
      short_description:
        "Exfoliating body scrubs, mineral mud treatments, Himalayan salt therapy, and detox body wraps.",
      full_description:
        "Renew your skin from head to toe with fine mineral salt polishes, purifying thermal mud treatments, and cocooning herbal body wraps that leave skin velvety smooth.",
      icon: "sun",
      benefits: [
        "Gentle full-body exfoliation",
        "Mineral mud & salt detoxification",
        "Silky, radiant skin tone",
      ],
      durations: [
        { minutes: 45, price: 1999 },
        { minutes: 60, price: 2699 },
        { minutes: 90, price: 3699 },
      ],
      image_url: "/images/massage-oil.jpg",
      is_active: true,
      sort_order: 6,
    },
    {
      id: "11111111-1111-4111-8111-111111111107",
      slug: "facials-peels-grooming",
      name: "Facials, Chemical Peels, Waxing, Mani-Pedi & Tanning",
      short_description:
        "Complete aesthetic care including luxury facials, chemical peels, body waxing, manicure, pedicure & tanning.",
      full_description:
        "From glass-skin radiance facials and gentle clinical chemical peels to hygienic body waxing, spa manicure, pedicure, and even-tone tanning rituals.",
      icon: "crown",
      benefits: [
        "Custom facials & chemical peels",
        "Hygienic body waxing & tanning",
        "Luxury manicure & pedicure",
      ],
      durations: [
        { minutes: 30, price: 1199 },
        { minutes: 60, price: 2199 },
        { minutes: 90, price: 3199 },
      ],
      image_url: "/images/therapy-room.jpg",
      is_active: true,
      sort_order: 7,
    },
    {
      id: "11111111-1111-4111-8111-111111111108",
      slug: "spa-packages-parties",
      name: "Spa Packages, Group Bookings & Spa Parties",
      short_description:
        "Curated half-day wellness packages, private group bookings, and celebratory spa parties.",
      full_description:
        "Host unforgettable wellness gatherings, corporate retreats, or bridal spa parties with bundled massage therapy, Jacuzzi access, facials, and private lounge hospitality.",
      icon: "footprints",
      benefits: [
        "All-inclusive luxury spa packages",
        "Group bookings & private parties",
        "24/7 online spa booking",
      ],
      durations: [
        { minutes: 90, price: 3999 },
        { minutes: 120, price: 5499 },
        { minutes: 180, price: 7999 },
      ],
      image_url: "/images/ambience-lounge.jpg",
      is_active: true,
      sort_order: 8,
    },
  ],
  offers: [
    {
      id: "22222222-2222-4222-8222-222222222201",
      title: "Relax • Rejuvenate • Revive",
      subtitle:
        "Enjoy 20% off your spa ritual or package — automatically applied at checkout.",
      coupon_code: "B2B20",
      discount_percent: 20,
      is_active: true,
      auto_apply: true,
      expires_at: "2027-12-31",
    },
  ],
  therapists: [
    {
      id: "33333333-3333-4333-8333-333333333301",
      name: "Ananya Sharma",
      specialty: "Couples Massage, Facials & Oil Treatments",
      is_available: true,
      off_days: [],
    },
    {
      id: "33333333-3333-4333-8333-333333333302",
      name: "Rohan Verma",
      specialty: "Massage Therapy, Hydrotherapy & Saunas",
      is_available: true,
      off_days: [],
    },
    {
      id: "33333333-3333-4333-8333-333333333303",
      name: "Meera Nair",
      specialty: "Body Scrub, Wraps, Mud & Salt Treatments",
      is_available: true,
      off_days: [],
    },
    {
      id: "33333333-3333-4333-8333-333333333304",
      name: "Kabir Malhotra",
      specialty: "Float Therapy, Ice Pools & Spa Packages",
      is_available: true,
      off_days: [],
    },
  ],
  bookings: [],
  reviews: [
    {
      id: "44444444-4444-4444-8444-444444444401",
      booking_id: null,
      customer_name: "Aarav Mehta",
      service_name: "Signature Massage Therapy",
      rating: 5,
      comment:
        "Best 24-hour wellness centre in Paharganj! Spotless private suites, amazing oil treatments, and genuinely skilled therapists.",
      is_approved: true,
      created_at: "2026-12-10T10:00:00.000Z",
    },
    {
      id: "44444444-4444-4444-8444-444444444402",
      booking_id: null,
      customer_name: "Priya Kapoor",
      service_name: "Couples Massage & Private Suites",
      rating: 5,
      comment:
        "Booked the couples massage package with Jacuzzi and infra-red sauna. Truly 5-star hospitality right in New Delhi.",
      is_approved: true,
      created_at: "2026-12-15T14:30:00.000Z",
    },
    {
      id: "44444444-4444-4444-8444-444444444403",
      booking_id: null,
      customer_name: "Vikramaditya Singh",
      service_name: "Hydrotherapy & Jacuzzis",
      rating: 5,
      comment:
        "The contrast of sauna and ice pool followed by a body scrub was incredible. Online spa booking took less than a minute.",
      is_approved: true,
      created_at: "2026-12-20T16:00:00.000Z",
    },
  ],
  contact_messages: [],
};
