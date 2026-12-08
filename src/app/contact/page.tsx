import type { Metadata } from "next";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { getSiteSettings } from "@/lib/data/queries";
import { ContactFormClient } from "@/components/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Bannu Hostel Hub for student support, hostel owner onboarding, or listing corrections.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const cleanWa = settings.contact_whatsapp.replace(/[^0-9]/g, "");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-medium tracking-[-0.02em] text-[#161B26]">Contact</h1>
        <p className="text-[#4A5262] mt-1 text-sm sm:text-base">
          Questions about a hostel listing, room availability in Bannu, or onboarding your hostel.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Site Contact Details (editable from Admin Settings) */}
        <div className="card-surface p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#161B26]">
            Official contact details
          </h2>

          <ul className="space-y-4 text-sm text-[#4A5262]">
            <li className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#6E7687] shrink-0 mt-1" strokeWidth={1.5} />
              <div>
                <span className="text-xs text-[#6E7687] block">
                  Phone
                </span>
                <span className="font-mono tabular-nums font-medium text-[#161B26]">
                  {settings.contact_phone}
                </span>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <MessageCircle className="w-4 h-4 text-[#6E7687] shrink-0 mt-1" strokeWidth={1.5} />
              <div>
                <span className="text-xs text-[#6E7687] block">
                  WhatsApp
                </span>
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono tabular-nums font-medium text-[#15803D] hover:underline"
                >
                  {settings.contact_whatsapp}
                </a>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#6E7687] shrink-0 mt-1" strokeWidth={1.5} />
              <div>
                <span className="text-xs text-[#6E7687] block">
                  Email
                </span>
                <span className="font-medium text-[#161B26]">
                  {settings.contact_email}
                </span>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#6E7687] shrink-0 mt-1" strokeWidth={1.5} />
              <div>
                <span className="text-xs text-[#6E7687] block">
                  Location
                </span>
                <span className="text-[#161B26]">{settings.office_address}</span>
              </div>
            </li>
          </ul>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
