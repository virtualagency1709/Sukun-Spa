import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Explore the serene, candlelit suites and relaxation lounge at Sukun Spa Delhi.",
};

const PHOTOS = [
  {
    src: "/images/hero-spa.jpg",
    title: "Royal Candlelit Treatment Suite",
    caption: "Private acoustic sanctuary with warm golden lantern lighting",
  },
  {
    src: "/images/massage-oil.jpg",
    title: "Botanical Essential Oils & Hot Basalt Stones",
    caption: "Cold-pressed therapeutic blends warmed to perfection",
  },
  {
    src: "/images/ambience-lounge.jpg",
    title: "Post-Ritual Relaxation Lounge",
    caption: "Unwind with complimentary herbal infusions after your therapy",
  },
  {
    src: "/images/therapy-room.jpg",
    title: "Couples & Solo Wellness Room",
    caption: "Fresh Egyptian cotton linens sanitized before every guest",
  },
];

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
          Sanctuary Tour
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-playfair)] text-4xl font-semibold text-white">
          A Glimpse of Tranquility
        </h1>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {PHOTOS.map((p) => (
          <div key={p.src} className="luxury-card overflow-hidden rounded-2xl">
            <div className="relative h-72 w-full sm:h-80">
              <Image
                src={p.src}
                alt={p.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="p-5">
              <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-white">
                {p.title}
              </h2>
              <p className="mt-1 text-xs text-[#a69d8b]">{p.caption}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/book"
          className="inline-block rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#0d0d0d]"
        >
          Experience It In Person
        </Link>
      </div>
    </div>
  );
}
