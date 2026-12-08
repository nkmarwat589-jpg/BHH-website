# Bannu Hostel Hub

> *"Find Your Hostel. Feel at Home."*

A mobile-first, lightweight, transparent student accommodation platform for **Bannu City, Khyber Pakhtunkhwa, Pakistan**, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

---

## Key Features

- **Public Discovery:** Home page, Hostels listing with live search, multi-facet filters (rent range, area, seater type `1/2/3/4+`, attached bathroom, seats available only, Wi-Fi included, solar, backup power, mess, master facilities), sorting, and **2–3 hostel side-by-side Compare**.
- **Transparent Hostel Details:** Photo gallery + lightbox, rent & seat availability summary, rooms grouped by seater type, electricity & solar backup breakdown, Wi-Fi speed/coverage, 7-day tabbed weekly food menu (highlighting **TODAY**), facilities & water/washroom info, rules, **"No Hidden Charges"** box, nearby places, **login-gated Warden Call/WhatsApp contacts**, Save to Favourites, Report Listing modal, and Similar Hostels.
- **Role-Based Accounts:**
  - **Student:** Save favourites, compare shortlisted hostels, update personal profile.
  - **Hostel Owner:** Submit new hostels (`Pending approval`), edit own hostels (rooms, rent, photos with automatic client-side WebP compression, weekly menu, wardens), and view contact-click stats.
  - **Admin (`/admin`):** Overview dashboard, 9-step Add/Edit Hostel Wizard (with Bulk Room Add, Menu Builder, autosave draft, and Student Preview), Duplicate/Publish/Feature/Delete hostels, Facilities Master Manager, Menu Templates Manager, User & Owner Approvals, Listing Approvals, Private Verification (CNIC stored in strictly admin-only RLS table), Reports, Contact Messages, Site Settings, and Analytics with CSV export.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend / Database / Auth / Storage:** Supabase (Postgres, RLS, Auth, Storage)
- **i18n & RTL-Ready:** Centralized dictionary (`src/i18n/en.ts`) and `getDirection()` helper ready for Phase 2 Urdu/Pashto support

---

## 1. Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and run the files in this exact order:
   1. `supabase/migrations/001_schema.sql` — creates all 20 tables, `available_beds` generated column, `wardens_public` view, profile trigger, and mobile-login helper.
   2. `supabase/migrations/002_rls.sql` — enables Row Level Security across all tables, restricts `wardens` phone/WhatsApp to authenticated users, locks `private_verification` (CNIC) to admins only, and creates the `hostel-photos` storage bucket.
   3. `supabase/seed.sql` — seeds `site_settings`, 16 master `facilities`, 1 sample `menu_templates` row, 2 complete `"Sample Data"` hostels, and a default admin account (`admin@bannuhostelhub.pk` / `ChangeMe123!`).
3. **Important Security Step:** Immediately log in as the default admin and change the email/password in Supabase Auth (or update `profiles.role = 'admin'` for your own registered account).

---

## 2. Running Locally

1. Copy `.env.example` to `.env.local` and fill in your Supabase keys:
   ```bash
   cp .env.example .env.local
   ```
   Set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
   *(Note: Even before setting Supabase keys, the app renders with the 2 clearly-labeled Sample Data hostels in read-only preview mode.)*

2. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000).

---

## 3. Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [vercel.com](https://vercel.com).
3. Add environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your production `https://...` URL)
4. In Supabase **Authentication → URL Configuration**, add your Vercel URL (`https://your-domain.vercel.app/**`) to **Redirect URLs** so password resets and email confirmations work cleanly.
5. Deploy!

---

## 4. Acceptance Check Walkthrough

1. Log in at `/login` as your **admin** user.
2. Visit `/admin/hostels/new` and complete the 9-step wizard (Basic Info, Photos, Bulk/Single Rooms, Warden Phone/WhatsApp, Electricity & Wi-Fi, 7-Day Weekly Menu, Facilities & Rules, Charges & Nearby, Review & Publish).
3. Visit `/hostels` — confirm the new hostel appears in search, filters, sorting, and 2–3 hostel comparison.
4. Open `/hostels/[slug]` while logged out — confirm warden phone and WhatsApp numbers are **hidden** (`Login to View`), then log in and confirm `Call Warden` and `WhatsApp Warden` appear.
