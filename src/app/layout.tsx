import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { BagProvider } from "@/components/bag/bag-provider";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { TrustStrip } from "@/components/storefront/trust-strip";
import { getStoreSettings } from "@/lib/catalogue-repository";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tumssoles — Warm Minimalist Lagos Footwear",
  description:
    "Warm minimalist leather footwear handcrafted in Lagos. Browse Male, Female, and Couple Set silhouettes and inquire directly on WhatsApp.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getStoreSettings();

  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF7F2] text-[#1F1915] font-sans overflow-x-clip">
        <BagProvider>
          <TrustStrip campusTrustLine={settings.campusTrustLine} />
          <SiteHeader brandName={settings.brandName} />
          <main className="flex-1">{children}</main>
          <SiteFooter brandName={settings.brandName} />
        </BagProvider>
      </body>
    </html>
  );
}
