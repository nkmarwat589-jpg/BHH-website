import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Banknote,
  Sun,
  Utensils,
  ShieldCheck,
  ArrowRight,
  Building2,
  GitCompareArrows,
  PhoneCall,
} from "lucide-react";
import { getDictionary } from "@/i18n";
import {
  getCurrentProfile,
  getFeaturedHostels,
  getPublishedHostels,
  getUserFavouriteIds,
} from "@/lib/data/queries";
import { POPULAR_BANNU_AREAS } from "@/lib/hostel-utils";
import { HomeHostelsSection } from "@/components/HomeHostelsSection";
import { HomeSearchBar } from "@/components/HomeSearchBar";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const t = getDictionary("en");
  const [featuredHostels, allPublished, profile] = await Promise.all([
    getFeaturedHostels(),
    getPublishedHostels(),
    getCurrentProfile(),
  ]);

  const favouriteIds = profile ? await getUserFavouriteIds(profile.id) : [];

  const areaOptions = Array.from(
    new Set([
      ...POPULAR_BANNU_AREAS,
      ...allPublished.map((h) => h.area).filter(Boolean),
    ])
  ).sort();

  const realHostels = allPublished.filter((h) => !h.is_sample);
  const displayedHostels =
    realHostels.length > 0 ? realHostels.slice(0, 6) : featuredHostels.slice(0, 3);

  return (
    <div className="bg-[#FFFFFF]">
      {/* 1. HERO SECTION — Full-Width Photographic Hero with Dark Navy Overlay */}
      <section className="relative min-h-[520px] sm:min-h-[580px] lg:min-h-[620px] flex items-center overflow-hidden bg-[#0B1F4B]">
        <Image
          src="/images/hostels/miryan-tower-corridor.jpg"
          alt="Bright modern student hostel interior in Bannu City"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0B1F4B]/90 via-[#0B1F4B]/70 to-[#0B1F4B]/45"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-28 sm:pt-32 sm:pb-32">
          <div className="max-w-2xl space-y-6 animate-rise">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs sm:text-sm font-medium text-white">
              <span
                className="w-2 h-2 rounded-full bg-[#F5B301]"
                aria-hidden="true"
              />
              <span>{t.home.heroBadge}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.03em] leading-[1.08] text-white">
              Find Your <span className="text-[#F5B301]">Perfect Hostel</span>{" "}
              in Bannu
            </h1>

            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              Discover affordable and comfortable student hostels in Bannu.
              Compare room options, monthly rent, facilities, and meal details
              before choosing your accommodation.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/hostels"
                className="h-12 px-6 rounded-full bg-[#2352D8] hover:bg-[#F5B301] hover:text-[#0B1F4B] text-white font-semibold text-sm shadow-[0_10px_25px_rgba(35,82,216,0.35)] inline-flex items-center gap-2 transition-all duration-150 active:scale-[0.98]"
              >
                <span>Explore Hostels</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING HOSTEL SEARCH BAR OVERLAPPING BOTTOM OF HERO */}
      <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14">
        <HomeSearchBar areaOptions={areaOptions} />

        {/* Quiet Popular Area Quick Links */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 pt-4 text-xs text-[#64748B]">
          <span>Popular areas in Bannu:</span>
          {POPULAR_BANNU_AREAS.map((area) => (
            <Link
              key={area}
              href={`/hostels?area=${encodeURIComponent(area)}`}
              className="text-[#0B1F4B] font-medium hover:text-[#2352D8] underline decoration-[rgba(11,31,75,0.2)] underline-offset-4 transition-colors duration-150"
            >
              {area}
            </Link>
          ))}
        </div>
      </div>

      {/* 2. HOSTEL LISTING SECTION */}
      <HomeHostelsSection
        hostels={displayedHostels}
        favouriteIds={favouriteIds}
        isAuthenticated={Boolean(profile)}
        viewAllLabel={t.home.viewAllHostels}
      />

      {/* 3. WHY STUDENTS USE BANNU HOSTEL HUB (Hairline Editorial Grid on #F7F9FC) */}
      <section className="bg-[#F7F9FC] border-y border-[rgba(11,31,75,0.08)] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial Summary */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#2352D8]">
                <span className="w-4 h-0.5 bg-[#F5B301] rounded-full" aria-hidden="true" />
                <span>Built for Bannu students</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#0B1F4B]">
                {t.home.whyTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                {t.home.whySubtitle}. Instead of relying on scattered WhatsApp forwards or arriving in Bannu without knowing the real monthly cost, inspect every essential clearly online.
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2352D8] hover:text-[#0B1F4B] transition-colors duration-150"
                >
                  Read about verification &amp; safety
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Clean Hairline 2x2 Specification Grid */}
            <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[rgba(11,31,75,0.09)] grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 divide-[rgba(11,31,75,0.08)] overflow-hidden">
              {[
                {
                  icon: Banknote,
                  title: "Clear PKR rent & utility bills",
                  desc: "See monthly seat rent, deposit terms, and whether electricity or Wi-Fi is included or billed separately.",
                },
                {
                  icon: Sun,
                  title: "Solar, generator & Wi-Fi details",
                  desc: "Check solar systems, generator or UPS backup, and Fibre or DSL coverage across rooms before move-in.",
                },
                {
                  icon: Utensils,
                  title: "7-day mess & food schedules",
                  desc: "Inspect breakfast, lunch, and dinner menus—including official hostel menu board photos where provided.",
                },
                {
                  icon: ShieldCheck,
                  title: "Protected warden contacts",
                  desc: "Phone and WhatsApp numbers stay gated behind login, alongside Basic CNIC and Verified physical-visit checks.",
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={`p-6 space-y-2.5 border-[rgba(11,31,75,0.08)] ${
                      idx < 2 ? "sm:border-b" : ""
                    } ${idx % 2 === 0 ? "sm:border-r" : ""}`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#F7F9FC] text-[#2352D8] flex items-center justify-center">
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-base font-semibold text-[#0B1F4B]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS (Editorial Horizontal Step Strip) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#0B1F4B]">
              {t.home.howItWorksTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              {t.home.howItWorksSubtitle}
            </p>
          </div>
          <Link
            href="/hostels"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2352D8] hover:text-[#0B1F4B] transition-colors duration-150"
          >
            Start searching
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              num: "01",
              icon: Search,
              title: t.home.step1Title,
              desc: t.home.step1Desc,
            },
            {
              num: "02",
              icon: GitCompareArrows,
              title: t.home.step2Title,
              desc: t.home.step2Desc,
            },
            {
              num: "03",
              icon: PhoneCall,
              title: t.home.step3Title,
              desc: t.home.step3Desc,
            },
          ].map((step, idx) => {
            const Icon = step.icon;
            return (
              <li
                key={step.num}
                className="pt-5 border-t-2 border-[rgba(11,31,75,0.1)] space-y-3 relative"
              >
                {idx === 0 && (
                  <span
                    className="absolute -top-0.5 left-0 w-12 h-0.5 bg-[#F5B301]"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center justify-between">
                  <span className="font-mono tabular-nums text-xs font-medium text-[#2352D8]">
                    Step {step.num}
                  </span>
                  <Icon className="w-4 h-4 text-[#64748B]" strokeWidth={1.5} />
                </div>
                <h3 className="text-base font-semibold text-[#0B1F4B]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {step.desc}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 5. FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="rounded-2xl bg-[#0B1F4B] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
              {t.home.ctaTitle}
            </h2>
            <p className="text-white/75 text-sm sm:text-base leading-relaxed">
              {t.home.ctaSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/signup"
              className="h-11 px-5 rounded-xl bg-[#F5B301] hover:bg-[#D99E00] text-[#0B1F4B] font-medium text-sm inline-flex items-center transition-colors duration-150 active:scale-[0.98]"
            >
              {t.home.ctaSignUp}
            </Link>
            <Link
              href="/signup?type=owner"
              className="h-11 px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium text-sm inline-flex items-center gap-2 transition-colors duration-150"
            >
              <Building2 className="w-4 h-4 text-[#F5B301]" strokeWidth={1.5} />
              {t.home.ctaListHostel}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
