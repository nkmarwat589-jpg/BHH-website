import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "./Logo";
import { getDictionary } from "@/i18n";
import type { SiteSettings } from "@/types/database";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const t = getDictionary("en");
  const year = new Date().getFullYear();
  const social = settings.social_links || {};

  return (
    <footer className="bg-[#0B1F4B] text-white/80 mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Logo darkText={false} />
            <p className="text-sm text-white/80 leading-relaxed">
              {settings.tagline || t.brand.tagline}
            </p>
            <p className="text-xs text-white/60 leading-relaxed">
              {t.brand.shortDescription}
            </p>
            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {social.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors duration-150"
                >
                  Facebook
                </a>
              )}
              {social.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors duration-150"
                >
                  Instagram
                </a>
              )}
              {social.tiktok && (
                <a
                  href={social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors duration-150"
                >
                  TikTok
                </a>
              )}
              {social.whatsapp && (
                <a
                  href={social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors duration-150"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#F5B301]" strokeWidth={1.5} />
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-medium text-white mb-4">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link href="/" className="hover:text-white transition-colors duration-150">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/hostels" className="hover:text-white transition-colors duration-150">
                  {t.nav.hostels}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors duration-150">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors duration-150">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* For Hostel Owners & Legal */}
          <div>
            <h3 className="text-sm font-medium text-white mb-4">
              {t.footer.forOwners}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link
                  href="/signup?type=owner"
                  className="inline-flex items-center gap-1.5 font-medium text-[#F5B301] hover:underline"
                >
                  {t.nav.listYourHostel}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors duration-150">
                  {t.nav.login}
                </Link>
              </li>
              <li className="pt-2 border-t border-white/10">
                <Link href="/privacy" className="hover:text-white transition-colors duration-150">
                  {t.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors duration-150">
                  {t.footer.terms}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-medium text-white mb-4">
              {t.footer.contactUs}
            </h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-white/55 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{settings.office_address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-white/55 shrink-0" strokeWidth={1.5} />
                <span className="font-mono text-xs tabular-nums">{settings.contact_phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-white/55 shrink-0" strokeWidth={1.5} />
                <span>{settings.contact_email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>
            © {year} {settings.site_name || t.brand.name}. {t.footer.rights}
          </p>
          <p>{t.hostels.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
