import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy practices of Bannu Hostel Hub.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <article className="card-surface p-6 sm:p-10 space-y-5 text-sm text-[#4A5262] leading-relaxed">
        <h1 className="text-3xl font-medium tracking-[-0.02em] text-[#161B26]">Privacy policy</h1>
        <p className="text-xs font-mono text-[#6E7687]">Last updated: 2026</p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#161B26]">1. Information we collect</h2>
          <p>
            When you create a student or hostel owner account, we collect your full name, email address, mobile number, and role. When owners submit hostels, we store hostel room, facility, and contact details.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#161B26]">2. Warden &amp; owner privacy protection</h2>
          <p>
            Warden and owner phone and WhatsApp numbers are hidden from logged-out public visitors and revealed only to authenticated users. Owner CNIC numbers and verification inspection records are stored in an admin-only private table and are never shown publicly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#161B26]">3. Usage analytics</h2>
          <p>
            We record anonymized search, filter, comparison, favourite, and warden-contact click counts to improve hostel transparency in Bannu City and provide owners with aggregate contact stats. We never sell student personal information to third parties.
          </p>
        </section>
      </article>
    </div>
  );
}
