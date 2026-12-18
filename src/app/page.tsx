import { getOffers, getReviews, getServices, getSettings } from "@/lib/db";
import { getNowInDelhi } from "@/lib/slots";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, services, offers, reviews] = await Promise.all([
    getSettings(),
    getServices(false),
    getOffers(false),
    getReviews(true),
  ]);

  const { dateStr } = getNowInDelhi();
  const activeOffer =
    offers.find((o) => !o.expires_at || o.expires_at >= dateStr) || null;

  return (
    <HomeClient
      settings={settings}
      services={services}
      activeOffer={activeOffer}
      reviews={reviews}
    />
  );
}
