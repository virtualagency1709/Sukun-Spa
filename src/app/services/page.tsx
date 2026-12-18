import type { Metadata } from "next";
import { getServices, getSettings } from "@/lib/db";
import ServicesClient from "@/components/ServicesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Spa & Massage Services",
  description:
    "Explore Body Massage, Relaxation, Aromatherapy, Thai, Swedish, Deep Tissue, Head & Foot Massage in Delhi.",
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([
    getServices(false),
    getSettings(),
  ]);
  return <ServicesClient services={services} settings={settings} />;
}
