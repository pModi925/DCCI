# Deoghar Chamber of Commerce & Industries (DCCI) — Web Portal & Admin CMS

Official web portal and Secretariat Content Management System (CMS) for **Deoghar Chamber of Commerce & Industries (DCCI)** — affiliated to the **Federation of Jharkhand Chamber of Commerce & Industries (FJCCI), Ranchi** (**Membership No.: `DAF-99`**).

- **Registered Office:** Bum Bum Baba Kutia Road, House of Advocate Vijay Shanker Jha, Deoghar – 814112, Jharkhand
- **Affiliation Category:** Affiliated Member, Federation of Jharkhand Chamber of Commerce & Industries (FJCCI), Ranchi (`DAF-99`)
- **Bilingual Support:** English & Hindi (`Inter` + `Noto Sans Devanagari` via `next/font/google`)
- **Theme Palette:** Deep Institutional Navy (`#0F2942`), Saffron/Gold Accent (`#D97706`), Slate Text (`#475569`), Off-White (`#F8FAFC`)

---

## About Deoghar Chamber of Commerce & Industries (DCCI)

Deoghar is the commercial, hospitality, and pilgrimage hub of the **Santhal Pargana** division of Jharkhand. Registered as an affiliated district trade body under **FJCCI, Ranchi** (**Membership No.: `DAF-99`**) and operating alongside the broader regional chamber ecosystem in Deoghar, **DCCI** serves as an organized voice for local traders, MSMEs, service providers, and industrial units.

- **Policy & Industrial Advocacy:** Coordinates with FJCCI, **JIADA** (Jharkhand Industrial Area Development Authority), District Administration, Commercial Taxes, and **JBVNL** on industrial area infrastructure, commercial power feeders, GST compliance, and ease of doing business.
- **Civic & Municipal Liaison:** Engages with Deoghar Municipal Corporation and local authorities on trade licensing, market logistics, and public-interest campaigns.
- **Member & Community Programs:** Organizes annual **Independence Day (15 August)** and **Republic Day (26 January)** flag-hoisting gatherings, **Holi Milan**, **Ambedkar Jayanti**, and business networking conclaves.
- **Member Base (81 Listed Enterprises):** Spans hospitality & pilgrimage hotels, hardware/building materials & marble/tiles, rice mills & agro-trade, steel/PVC manufacturing & printing presses, healthcare & pharmaceuticals, automobiles, jewellery & textiles, transport/logistics, and legal/CA/tax professionals.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Backend & Infrastructure:** Supabase (PostgreSQL + Row Level Security, Auth via `@supabase/ssr`, Storage buckets `dcci-pdfs` & `dcci-gallery`, and Realtime Postgres Changes)
- **Fallback Mode:** Runs out of the box with interactive in-memory seed data if Supabase environment variables are not configured.

---

## Features

### Public Portal (`src/app/(public)/`)
- **Home (`/`):** Hero section, dynamic announcement & pinned-notice ticker, About + Mission & Vision cards, Leadership messages, latest bilingual circulars with View/Download PDF links, Core Business Services, and Government Quick Links (FJCCI, Govt. of Jharkhand, JSPCB, Commercial Taxes Jharkhand, JBVNL, GST Council).
- **About (`/about`) & Activities (`/activities`):** Institutional overview, Chamber objectives, office bearers, initiatives, and event highlights.
- **Membership Directory & Application (`/membership`):** Live search by member name, firm name, mobile number, or serial number; category pills (`Life`, `General`, `Corporate`, `Patron`, `Affiliated`) and Annual Fee status filters (`All`, `Paid`, `Pending`); plus an online **Apply for Membership** tab (`?tab=apply`). Includes the imported 81-member DCCI directory (57 Paid, 24 Pending).
- **Communications (`/communications`):** Filterable archive of Notices, Memorandums, Letters, Election Results, and Events with English/Hindi toggles and inline PDF preview modal.
- **Grievance Portal (`/grievance`):** Grievance submission generating a Ticket Reference ID (`DCCI-2026-XXXX`) plus live Ticket Status Lookup backed by the `lookup_grievance_by_ticket` Postgres RPC.
- **Gallery (`/gallery`):** Filterable media grid (`Events`, `Delegations`, `Press`, `Video`) with lightbox modal.
- **Contact (`/contact`):** Registered address, dynamic office hours/email/phone, and embedded Deoghar Google Map.

### Protected Admin CMS (`src/app/admin/`)
Guarded by `src/middleware.ts` and server-side session checks (`src/lib/auth-guard.ts`):
- **Login (`/admin/login`):** Email structure validation, show/hide password toggle, friendly error responses for invalid credentials, and Demo Admin login when running without Supabase credentials.
- **Dashboard (`/admin`):** Live counts for Total Members, Fee Paid vs Pending, Published Notices, and Open Grievance Tickets, plus quick action links.
- **Notices & PDF Manager (`/admin/notices`):** Create, edit, pin/unpin, and delete notices with drag-and-drop PDF uploads to `dcci-pdfs`, file size display, and live preview links.
- **Member Directory & Fee Manager (`/admin/members`):** Add/edit/delete members, filter by fee status, toggle Annual Fee Paid/Pending inline, download CSV template, and bulk-import members via CSV.
- **Grievance Desk (`/admin/grievances`):** Filter by ticket status (`Pending` → `In Review` → `Resolved`), save public resolution notes, and receive real-time toast alerts on new submissions.
- **Gallery Manager (`/admin/gallery`):** Upload photos/MP4s to `dcci-gallery` or add video embed URLs, **edit** existing items (title, category, media type, date, replacement file/URL), and delete with confirmation.
- **Website Content & Settings (`/admin/settings`):** Live editor for hero copy, announcement ticker, contact info, office hours, affiliation number, and Leadership messages.

---

## Project Structure

```text
├── src/
│   ├── middleware.ts                  # Protects /admin/* and refreshes Supabase SSR cookies
│   ├── types/database.ts              # Strict TypeScript interfaces for all tables
│   ├── lib/
│   │   ├── supabase/                  # config.ts, client.ts, server.ts
│   │   ├── data-service.ts            # Unified SSR reads (Supabase + mock fallback)
│   │   ├── seed-data.ts               # Fallback seed data (incl. 81 DCCI members)
│   │   ├── mock-store.ts              # In-memory store for fallback mode
│   │   └── auth-guard.ts              # Server-side admin auth verification
│   ├── components/
│   │   ├── public/                    # PublicHeader, PublicFooter, directory/gallery/grievance clients
│   │   ├── admin/                     # AdminShell, login & CMS manager clients
│   │   ├── supabase/                  # RealtimeRefresh (Postgres Changes listener)
│   │   └── ui/                        # ToastProvider, ConfirmDialog, EmptyState, Skeletons, DcciLogo
│   └── app/
│       ├── (public)/                  # Public routes
│       ├── admin/                     # Admin login & protected CMS dashboard routes
│       └── api/                       # Route handlers (notices, members, grievances, gallery, settings, upload, sample-pdf)
└── supabase/
    ├── config.jsonc                   # Local CLI config (ports 55320–55329, Auth URLs, storage buckets)
    ├── schemas/01_dcci_schema.sql     # Declarative schema (tables, grants, RLS, RPC)
    ├── migrations/                    # Tracked SQL migrations (tables + storage RLS + realtime)
    ├── seed.sql                       # Idempotent database seed data
    └── schema.sql                     # Standalone full SQL script for manual SQL Editor setup
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run in Mock / Fallback Mode (No Supabase Required)

If `.env.local` is absent or empty, the app starts immediately using the built-in mock store:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use **Admin Login** (`/admin/login`) and click **Sign in as Demo Committee Admin** to test all CMS operations.

---

### 3. Run Locally with Docker Supabase (Recommended for Development)

Prerequisites: **Docker Desktop** running.

1. Start the local Supabase stack (configured on ports `55320–55329` in `supabase/config.jsonc` to avoid Windows Hyper-V excluded port conflicts):
   ```bash
   npx supabase start
   ```
2. Apply migrations, storage buckets/policies, Realtime publication, and seed data:
   ```bash
   npx supabase db reset --yes
   ```
3. Configure `.env.local` (already git-ignored via `.env*`) using the local values printed by `npx supabase start` (see `.env.local.example` for variable names):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<local-publishable-key>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<local-publishable-key>
   ```
4. Create a local Admin user in **Supabase Studio** at [http://127.0.0.1:55323](http://127.0.0.1:55323) → **Authentication → Users → Add user** (enable auto-confirm).
5. Start the Next.js server:
   ```bash
   npm run dev
   ```

---

### 4. Deploy / Push to a Hosted Supabase Project

1. Authenticate and link your project:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   ```
2. Preview and push migrations + config:
   ```bash
   npx supabase db push --dry-run --remote
   npx supabase db push --yes --remote
   npx supabase config push --yes
   ```
3. Update `.env.local` (or your hosting provider environment variables) with your hosted `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

---

## Verification & Scripts

```bash
npm run dev      # Start Next.js development server
npm run lint     # Run ESLint
npm run build    # Build production bundle
npm run start    # Start production server
npx supabase db advisors --local   # Check local Postgres RLS & performance advisors
```
