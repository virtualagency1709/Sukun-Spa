import type { DatabaseStore } from "./types";

export const DEFAULT_STORE: DatabaseStore = {
  settings: {
    id: "default",
    spa_name: "Sukun Spa",
    tagline: "Walk In & Feel The Difference",
    sub_tagline: "Visit us for ultimate relaxation and wellness",
    phone: "+91 73033 71420",
    phone_tel: "+917303371420",
    whatsapp_number: "917303371420",
    email: "concierge@sukunspa.in",
    address: "M-42, Greater Kailash II, New Delhi, Delhi 110048",
    map_embed_url:
      "https://www.google.com/maps?q=Greater+Kailash+II+New+Delhi+110048&output=embed",
    timings_label: "10:00 AM – 10:00 PM, All Days",
    open_hour: 10,
    close_hour: 22,
    slot_interval_minutes: 30,
    max_concurrent_therapists: 3,
    holidays: [],
  },
  services: [
    {
      id: "11111111-1111-4111-8111-111111111101",
      slug: "body-massage",
      name: "Body Massage",
      short_description:
        "A restorative full-body ritual that melts away muscular fatigue and restores natural vitality.",
      full_description:
        "Our signature full-body massage combines rhythmic palm strokes, gentle kneading, and warm botanical oils to release tension from head to toe while improving circulation and deep cellular rest.",
      icon: "sparkles",
      benefits: [
        "Relieves full-body stiffness",
        "Improves blood circulation",
        "Restores mental clarity",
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
      slug: "relaxation-massage",
      name: "Relaxation Massage",
      short_description:
        "Slow, flowing strokes designed to quiet the nervous system and invite effortless serenity.",
      full_description:
        "Tailored for guests seeking pure calm, this gentle therapy uses long, uninterrupted effleurage movements in a candlelit suite to lower cortisol levels and promote restorative sleep.",
      icon: "feather",
      benefits: [
        "Calms the nervous system",
        "Reduces stress & anxiety",
        "Promotes deeper sleep",
      ],
      durations: [
        { minutes: 30, price: 1399 },
        { minutes: 60, price: 2299 },
        { minutes: 90, price: 3199 },
      ],
      image_url: "/images/ambience-lounge.jpg",
      is_active: true,
      sort_order: 2,
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      slug: "aromatherapy-massage",
      name: "Aromatherapy Massage",
      short_description:
        "Pure therapeutic essential oils blended to harmonize mood, breath, and body balance.",
      full_description:
        "Choose from calming lavender, grounding sandalwood, or uplifting lemongrass blends. Warm essential oils penetrate deeply as soothing acupressure techniques awaken your senses.",
      icon: "droplets",
      benefits: [
        "Balances mood & energy",
        "Nourishes skin deeply",
        "Eases emotional fatigue",
      ],
      durations: [
        { minutes: 30, price: 1599 },
        { minutes: 60, price: 2699 },
        { minutes: 90, price: 3699 },
      ],
      image_url: "/images/massage-oil.jpg",
      is_active: true,
      sort_order: 3,
    },
    {
      id: "11111111-1111-4111-8111-111111111104",
      slug: "thai-massage",
      name: "Thai Massage",
      short_description:
        "Ancient assisted yoga-style stretching and rhythmic compression along energy meridians.",
      full_description:
        "Performed on a cushioned mat in comfortable attire, traditional Thai therapy blends acupressure, gentle joint mobilization, and assisted stretches to unlock flexibility and energy flow.",
      icon: "wind",
      benefits: [
        "Increases joint flexibility",
        "Unblocks energy pathways",
        "Realigns posture",
      ],
      durations: [
        { minutes: 30, price: 1699 },
        { minutes: 60, price: 2799 },
        { minutes: 90, price: 3899 },
      ],
      image_url: "/images/hero-spa.jpg",
      is_active: true,
      sort_order: 4,
    },
    {
      id: "11111111-1111-4111-8111-111111111105",
      slug: "swedish-massage",
      name: "Swedish Massage",
      short_description:
        "Classic European technique using warm oil, long gliding strokes, and gentle muscle kneading.",
      full_description:
        "Ideal for first-time spa guests and regular wellness seekers alike, Swedish massage eases surface muscle tension, stimulates lymphatic drainage, and leaves you feeling weightless.",
      icon: "sun",
      benefits: [
        "Boosts lymphatic flow",
        "Eases everyday soreness",
        "Deeply rejuvenating",
      ],
      durations: [
        { minutes: 30, price: 1499 },
        { minutes: 60, price: 2499 },
        { minutes: 90, price: 3499 },
      ],
      image_url: "/images/therapy-room.jpg",
      is_active: true,
      sort_order: 5,
    },
    {
      id: "11111111-1111-4111-8111-111111111106",
      slug: "deep-tissue-massage",
      name: "Deep Tissue Massage",
      short_description:
        "Focused, slow-pressure therapy targeting chronic knots and deep myofascial tension.",
      full_description:
        "Designed for athletes, travelers, and desk-bound professionals, our therapists apply deliberate forearm and thumb pressure to release stubborn adhesions in the neck, shoulders, and lower back.",
      icon: "flame",
      benefits: [
        "Releases chronic muscle knots",
        "Aids athletic recovery",
        "Relieves neck & back pain",
      ],
      durations: [
        { minutes: 30, price: 1799 },
        { minutes: 60, price: 2999 },
        { minutes: 90, price: 3999 },
      ],
      image_url: "/images/massage-oil.jpg",
      is_active: true,
      sort_order: 6,
    },
    {
      id: "11111111-1111-4111-8111-111111111107",
      slug: "head-massage",
      name: "Head Massage",
      short_description:
        "Nourishing scalp, temple, and neck ritual to dissolve migraines and mental exhaustion.",
      full_description:
        "Using warm herbal-infused oils and rhythmic cranial acupressure, this focused treatment relieves eye strain, sinus tension, and stress headaches while conditioning the scalp.",
      icon: "crown",
      benefits: [
        "Relieves headaches & eye strain",
        "Eases neck stiffness",
        "Nourishes hair & scalp",
      ],
      durations: [
        { minutes: 30, price: 999 },
        { minutes: 60, price: 1699 },
        { minutes: 90, price: 2399 },
      ],
      image_url: "/images/ambience-lounge.jpg",
      is_active: true,
      sort_order: 7,
    },
    {
      id: "11111111-1111-4111-8111-111111111108",
      slug: "foot-massage",
      name: "Foot Massage",
      short_description:
        "Precision reflexology and warm balm therapy to revive tired feet and whole-body balance.",
      full_description:
        "Rooted in reflexology zones, our therapists stimulate key pressure points across the soles, ankles, and calves to soothe plantar fatigue and restore grounding energy.",
      icon: "footprints",
      benefits: [
        "Revives tired feet & calves",
        "Stimulates reflexology points",
        "Improves lower-limb circulation",
      ],
      durations: [
        { minutes: 30, price: 999 },
        { minutes: 60, price: 1699 },
        { minutes: 90, price: 2399 },
      ],
      image_url: "/images/hero-spa.jpg",
      is_active: true,
      sort_order: 8,
    },
  ],
  offers: [
    {
      id: "22222222-2222-4222-8222-222222222201",
      title: "Complete Relaxation for Body & Mind",
      subtitle:
        "Enjoy 20% off your first wellness ritual — automatically applied at checkout.",
      coupon_code: "SUKUN20",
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
      specialty: "Aromatherapy & Swedish",
      is_available: true,
      off_days: [],
    },
    {
      id: "33333333-3333-4333-8333-333333333302",
      name: "Rohan Verma",
      specialty: "Deep Tissue & Thai",
      is_available: true,
      off_days: [],
    },
    {
      id: "33333333-3333-4333-8333-333333333303",
      name: "Meera Nair",
      specialty: "Relaxation, Head & Foot",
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
      service_name: "Deep Tissue Massage",
      rating: 5,
      comment:
        "Walked in with terrible shoulder stiffness after a long flight to Delhi and walked out feeling brand new. Spotless rooms and genuinely skilled therapists.",
      is_approved: true,
      created_at: "2026-11-10T10:00:00.000Z",
    },
    {
      id: "44444444-4444-4444-8444-444444444402",
      booking_id: null,
      customer_name: "Priya Kapoor",
      service_name: "Aromatherapy Massage",
      rating: 5,
      comment:
        "The ambience is pure luxury—warm candlelight, calming essential oils, and zero rush. Truly lives up to Walk In & Feel The Difference.",
      is_approved: true,
      created_at: "2026-11-18T14:30:00.000Z",
    },
    {
      id: "44444444-4444-4444-8444-444444444403",
      booking_id: null,
      customer_name: "Vikramaditya Singh",
      service_name: "Thai Massage",
      rating: 5,
      comment:
        "Best Thai massage in South Delhi. Booking online took 30 seconds and the WhatsApp reminder was super convenient.",
      is_approved: true,
      created_at: "2026-12-01T16:00:00.000Z",
    },
  ],
  contact_messages: [],
};
