import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentProfile, getSiteSettings } from "@/lib/data/queries";
import { getDirection } from "@/i18n";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bannu Hostel Hub — Verified Student Hostels in Bannu",
    template: "%s | Bannu Hostel Hub",
  },
  description:
    "Compare student hostels across Bannu City, KPK, Pakistan — transparent monthly rent in PKR, real photos, room seaters, solar & electricity backup, Wi-Fi, and weekly food menus.",
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "Bannu Hostel Hub",
    title: "Bannu Hostel Hub — Verified Student Hostels in Bannu",
    description:
      "Honest, comparable student hostels across Bannu City, Khyber Pakhtunkhwa.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, settings] = await Promise.all([
    getCurrentProfile(),
    getSiteSettings(),
  ]);

  const dir = getDirection("en");

  return (
    <html lang="en" dir={dir} className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0B1F4B]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0B1F4B] focus:text-white focus:font-medium"
        >
          Skip to main content
        </a>
        <Navbar
          initialProfile={profile}
          contactPhone={settings.contact_phone}
          contactEmail={settings.contact_email}
          tagline={settings.tagline}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
