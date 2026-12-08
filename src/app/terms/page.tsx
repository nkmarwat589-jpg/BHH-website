import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use for students, parents, and hostel owners on Bannu Hostel Hub.",
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <article className="card-surface p-6 sm:p-10 space-y-5 text-sm text-[#4A5262] leading-relaxed">
        <h1 className="text-3xl font-medium tracking-[-0.02em] text-[#161B26]">Terms of use</h1>
        <p className="text-xs font-mono text-[#6E7687]">Last updated: 2026</p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#161B26]">1. Informational platform</h2>
          <p>
            Bannu Hostel Hub is an informational accommodation directory for students and parents looking for hostels in Bannu City, Pakistan. We do not process rent payments or act as a broker.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#161B26]">2. Verification &amp; student due diligence</h2>
          <p>
            We verify what we can (Basic: owner CNIC check; Verified: CNIC + physical visit + photo confirmation), but no platform can guarantee zero fraud. Students and parents must always visit the hostel in person and confirm room, food, utility, and payment terms before paying any money.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#161B26]">3. Hostel owner responsibilities</h2>
          <p>
            Hostel owners must upload only real photos they have permission to publish, state monthly rent and extra charges honestly, and keep seat availability up to date. Misleading listings reported by students may be unpublished by administrators.
          </p>
        </section>
      </article>
    </div>
  );
}
