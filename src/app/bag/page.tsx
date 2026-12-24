import type { Metadata } from "next";
import { BagView } from "@/components/bag/bag-view";
import { getStoreSettings } from "@/lib/catalogue-repository";

export const metadata: Metadata = {
  title: "Your Bag — Tumssoles",
  description:
    "Review your selected Slippers and Couple Sets and send a WhatsApp Inquiry to Tumssoles.",
};

export const dynamic = "force-dynamic";

export default async function BagPage() {
  const settings = await getStoreSettings();

  return <BagView settings={settings} />;
}
