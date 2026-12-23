import type { Metadata } from "next";
import { Cinzel, Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/db";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FloatingActions from "@/components/FloatingActions";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sukun-spa.vercel.app";
  const baseUrl = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${settings.spa_name} | Luxury Spa & Body Massage in Delhi`,
      template: `%s | ${settings.spa_name}`,
    },
    description: `${settings.tagline}. ${settings.sub_tagline}. Experience Body Massage, Thai Massage, Deep Tissue, Aromatherapy, and Swedish Massage in Delhi.`,
    keywords: [
      "B2B Massage Spa Paharganj",
      "massage spa in Paharganj",
      "24 hour spa Delhi",
      "couples massage Delhi",
      "hydrotherapy Jacuzzi Delhi",
      "infra-red sauna",
      "body scrub and wraps",
      "wellness centre Paharganj",
    ],
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: settings.spa_name,
      title: `${settings.spa_name} — ${settings.tagline}`,
      description: settings.sub_tagline,
      images: [{ url: "/images/hero-spa.jpg", width: 1200, height: 630 }],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "DaySpa",
    name: settings.spa_name,
    description: `${settings.tagline} — ${settings.sub_tagline}`,
    telephone: settings.phone_tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "New Delhi",
      addressRegion: "DL",
      addressCountry: "IN",
    },
    openingHours: "Mo-Su 00:00-23:59",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "225",
    },
    priceRange: "₹999 - ₹3999",
    image: "/images/hero-spa.jpg",
  };

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cinzel.variable} ${poppins.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#0d0d0d] text-[#f5f0e6] antialiased selection:bg-[#C9A227]/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema),
          }}
        />
        <SiteHeader settings={settings} />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
        <FloatingActions settings={settings} />
      </body>
    </html>
  );
}
