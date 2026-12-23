-- ==============================================================================
-- SUKUN SPA — SEED DATA (8 Core Services, Offer, Therapists, Reviews, Settings)
-- ==============================================================================

INSERT INTO site_settings (
  id, spa_name, tagline, sub_tagline, phone, phone_tel, whatsapp_number,
  email, address, timings_label, open_hour, close_hour, slot_interval_minutes, max_concurrent_therapists
) VALUES (
  'default',
  'B2B Massage Spa Paharganj',
  'Relax • Rejuvenate • Revive',
  '4.9★ Rated Luxury Spa & Wellness Centre in Paharganj, New Delhi — Open 24 Hours',
  '+91 73033 71420',
  '+917303371420',
  '917303371420',
  'concierge@b2bmassagespa.in',
  '3484, Sang Trashan Marg, Ratan Lal Market, Kaseru Walan, Paharganj, New Delhi, Delhi 110055',
  'Open 24 Hours • All Days',
  0,
  24,
  30,
  3
) ON CONFLICT (id) DO NOTHING;

INSERT INTO services (slug, name, short_description, full_description, icon, benefits, durations, image_url, sort_order) VALUES
(
  'body-massage',
  'Body Massage',
  'A restorative full-body ritual that melts away muscular fatigue and restores natural vitality.',
  'Our signature full-body massage combines rhythmic palm strokes, gentle kneading, and warm botanical oils to release tension from head to toe while improving circulation and deep cellular rest.',
  'sparkles',
  '["Relieves full-body stiffness","Improves blood circulation","Restores mental clarity"]',
  '[{"minutes":30,"price":1499},{"minutes":60,"price":2499},{"minutes":90,"price":3499}]',
  '/images/therapy-room.jpg',
  1
),
(
  'relaxation-massage',
  'Relaxation Massage',
  'Slow, flowing strokes designed to quiet the nervous system and invite effortless serenity.',
  'Tailored for guests seeking pure calm, this gentle therapy uses long, uninterrupted effleurage movements in a candlelit suite to lower cortisol levels and promote restorative sleep.',
  'feather',
  '["Calms the nervous system","Reduces stress & anxiety","Promotes deeper sleep"]',
  '[{"minutes":30,"price":1399},{"minutes":60,"price":2299},{"minutes":90,"price":3199}]',
  '/images/ambience-lounge.jpg',
  2
),
(
  'aromatherapy-massage',
  'Aromatherapy Massage',
  'Pure therapeutic essential oils blended to harmonize mood, breath, and body balance.',
  'Choose from calming lavender, grounding sandalwood, or uplifting lemongrass blends. Warm essential oils penetrate deeply as soothing acupressure techniques awaken your senses.',
  'droplets',
  '["Balances mood & energy","Nourishes skin deeply","Eases emotional fatigue"]',
  '[{"minutes":30,"price":1599},{"minutes":60,"price":2699},{"minutes":90,"price":3699}]',
  '/images/massage-oil.jpg',
  3
),
(
  'thai-massage',
  'Thai Massage',
  'Ancient assisted yoga-style stretching and rhythmic compression along energy meridians.',
  'Performed on a cushioned mat in comfortable attire, traditional Thai therapy blends acupressure, gentle joint mobilization, and assisted stretches to unlock flexibility and energy flow.',
  'wind',
  '["Increases joint flexibility","Unblocks energy pathways","Realigns posture"]',
  '[{"minutes":30,"price":1699},{"minutes":60,"price":2799},{"minutes":90,"price":3899}]',
  '/images/hero-spa.jpg',
  4
),
(
  'swedish-massage',
  'Swedish Massage',
  'Classic European technique using warm oil, long gliding strokes, and gentle muscle kneading.',
  'Ideal for first-time spa guests and regular wellness seekers alike, Swedish massage eases surface muscle tension, stimulates lymphatic drainage, and leaves you feeling weightless.',
  'sun',
  '["Boosts lymphatic flow","Eases everyday soreness","Deeply rejuvenating"]',
  '[{"minutes":30,"price":1499},{"minutes":60,"price":2499},{"minutes":90,"price":3499}]',
  '/images/therapy-room.jpg',
  5
),
(
  'deep-tissue-massage',
  'Deep Tissue Massage',
  'Focused, slow-pressure therapy targeting chronic knots and deep myofascial tension.',
  'Designed for athletes, travelers, and desk-bound professionals, our therapists apply deliberate forearm and thumb pressure to release stubborn adhesions in the neck, shoulders, and lower back.',
  'flame',
  '["Releases chronic muscle knots","Aids athletic recovery","Relieves neck & back pain"]',
  '[{"minutes":30,"price":1799},{"minutes":60,"price":2999},{"minutes":90,"price":3999}]',
  '/images/massage-oil.jpg',
  6
),
(
  'head-massage',
  'Head Massage',
  'Nourishing scalp, temple, and neck ritual to dissolve migraines and mental exhaustion.',
  'Using warm herbal-infused oils and rhythmic cranial acupressure, this focused treatment relieves eye strain, sinus tension, and stress headaches while conditioning the scalp.',
  'crown',
  '["Relieves headaches & eye strain","Eases neck stiffness","Nourishes hair & scalp"]',
  '[{"minutes":30,"price":999},{"minutes":60,"price":1699},{"minutes":90,"price":2399}]',
  '/images/ambience-lounge.jpg',
  7
),
(
  'foot-massage',
  'Foot Massage',
  'Precision reflexology and warm balm therapy to revive tired feet and whole-body balance.',
  'Rooted in reflexology zones, our therapists stimulate key pressure points across the soles, ankles, and calves to soothe plantar fatigue and restore grounding energy.',
  'footprints',
  '["Revives tired feet & calves","Stimulates reflexology points","Improves lower-limb circulation"]',
  '[{"minutes":30,"price":999},{"minutes":60,"price":1699},{"minutes":90,"price":2399}]',
  '/images/hero-spa.jpg',
  8
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO offers (title, subtitle, coupon_code, discount_percent, is_active, auto_apply, expires_at) VALUES
(
  'Complete Relaxation for Body & Mind',
  'Enjoy 20% off your first wellness ritual — automatically applied at checkout.',
  'SUKUN20',
  20,
  TRUE,
  TRUE,
  '2027-12-31'
) ON CONFLICT (coupon_code) DO NOTHING;

INSERT INTO therapists (name, specialty, is_available) VALUES
('Ananya Sharma', 'Aromatherapy & Swedish', TRUE),
('Rohan Verma', 'Deep Tissue & Thai', TRUE),
('Meera Nair', 'Relaxation, Head & Foot', TRUE);

INSERT INTO reviews (customer_name, service_name, rating, comment, is_approved) VALUES
('Aarav Mehta', 'Deep Tissue Massage', 5, 'Walked in with terrible shoulder stiffness after a long flight to Delhi and walked out feeling brand new. Spotless rooms and genuinely skilled therapists.', TRUE),
('Priya Kapoor', 'Aromatherapy Massage', 5, 'The ambience is pure luxury—warm candlelight, calming essential oils, and zero rush. Truly lives up to Walk In & Feel The Difference.', TRUE),
('Vikramaditya Singh', 'Thai Massage', 5, 'Best Thai massage in South Delhi. Booking online took 30 seconds and the WhatsApp reminder was super convenient.', TRUE);
