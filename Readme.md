# Thikana — Hostel Booking Management Frontend

Web application for **Thikana**, a full-stack student hostel discovery, live room/seat selection, Stripe Checkout payment, and role-based management platform built with **Next.js 16 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS v4, Zustand, and shadcn/ui**.

## Live Links & Repositories

| Resource                 | URL                                                          |
| ------------------------ | ------------------------------------------------------------ |
| **Live Frontend App**    | https://hostel-booking-frontend-weld.vercel.app              |
| **Live Backend API**     | https://hostel-booking-backend-7jme.onrender.com             |
| **Swagger API Docs**     | https://hostel-booking-backend-7jme.onrender.com/api/v1/docs |
| **Frontend GitHub Repo** | https://github.com/Rokon-Khan/hostel-booking-frontend.git    |
| **Backend GitHub Repo**  | https://github.com/Rokon-Khan/hostel-booking-backend.git     |

## Demo Credentials

| Role        | Email                 | Password       |
| ----------- | --------------------- | -------------- |
| **Admin**   | `rokonjust@gmail.com` | `Pass@135`     |
| **Manager** | `farhana@thikana.app` | `Password@123` |
| **Student** | `rokon454@gmail.com`  | `Pass@135`     |

---

## Core Features

- **Public Hostel Discovery**
  - Landing page with live platform stats, featured hostels, and resident testimonials.
  - Multi-facet search and filter explorer (`/hostels`) by city, gender (`MALE` / `FEMALE`), AC/fan, rent range, sorting (`newest`, `rent_asc`, `rent_desc`, `rating`), and numbered pagination.
  - Hostel detail page (`/hostels/[id]`) with room breakdown, live seat availability grid (`AVAILABLE`, `HELD`, `OCCUPIED`, `INACTIVE`), verified resident reviews, and inline stay booking panel.
- **Authentication & Security**
  - Student registration with mandatory **Gender (`Male` / `Female`)** selection and 6-digit OTP email verification (`/verify-email`).
  - Login, forgot password (`/forgot-password`), and OTP reset password (`/reset-password`) flows with password visibility eye toggles.
  - **Next.js 16 `src/proxy.ts`** handles `httpOnly` `accessToken` / `refreshToken` silent refresh and strict role-based route protection.
  - All API requests go through server-side Next.js default `fetch` helpers with **Zustand** client state hydration.
- **Role-Based Dashboards (`STUDENT`, `MANAGER`, `ADMIN`)**
  - **Student (`/dashboard/student`):** Overview stats, applications/bookings management (edit pending, cancel, delete rejected/cancelled, pay approved via Stripe), payments history, downloadable PDF invoices, and profile/photo update.
  - **Manager (`/dashboard/manager`):** Overview stats, own hostels CRUD with Cloudinary cover photo uploads, rooms & seats manager, incoming applications (approve/reject/complete), and payments history.
  - **Admin (`/dashboard/admin`):** Platform overview with Recharts revenue & occupancy charts, users management (role promotion & block/unblock), hostels/rooms/seats management directly under `/dashboard/admin/hostels`, all bookings, all payments (with **Sync Stripe** fallback & **Refund** action), and immutable audit logs.
- **Consistent Dashboard UX**
  - Reusable search, status/role/action filters, `From`–`To` date-range filters, and numbered pagination (`< Previous [1] 2 ... Next >`) across every table.
  - Profile photo upload to Cloudinary with instant local image preview and rounded-square avatar styling for **all roles** (Student, Manager, Admin).
  - High-contrast green success and red error toast notifications (`sonner`).
  - Light theme by default for every new visitor, with optional cookie-persisted light/dark toggle.
- **Payments & PDF Receipts**
  - Stripe Checkout redirection (`BDT`), read-only `/payment/success` status verification page, `/payment/cancel` page, and authenticated PDF invoice download proxy (`/api/invoices/[id]/pdf`).

---

## Tech Stack

| Layer                    | Technology                                                  |
| ------------------------ | ----------------------------------------------------------- |
| **Framework**            | Next.js 16.4.6 (App Router, Turbopack, `proxy.ts`)          |
| **UI & Language**        | React 19, TypeScript 5.7                                    |
| **Styling & Components** | Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide Icons |
| **State & Validation**   | Zustand 5, Zod 4                                            |
| **Charts, OTP & Toasts** | Recharts 3, `input-otp`, Sonner 2                           |
| **Auth Utilities**       | `jwt-decode`, `httpOnly` cookie session management          |
| **Analytics & Tooling**  | `@vercel/analytics`, `pnpm`                                 |

---

## Project Structure

```text
src/
├── app/
│   ├── actions/                # Server Actions (login, register, sign out)
│   ├── api/invoices/[id]/pdf/  # Authenticated PDF invoice download proxy
│   ├── dashboard/
│   │   ├── admin/              # Users, Hostels, Bookings, Payments, Audit Logs, Profile
│   │   ├── manager/            # Hostels, Bookings, Payments, Profile
│   │   └── student/            # Bookings, Payments, Profile
│   ├── hostels/                # Public explorer & hostel detail pages
│   ├── login/, register/, verify-email/, forgot-password/, reset-password/
│   └── payment/                # Stripe success & cancel pages
├── components/
│   ├── auth/                   # Auth forms & OTP verification UI
│   ├── dashboard/              # Role dashboards, table toolbar, pagination, dialogs
│   ├── hostels/                # Cards, explorer, detail, reviews
│   ├── providers/              # ThemeProvider (light default) & AuthHydrator
│   ├── shared/                 # Brand, UserAvatar, StatusBadge, SeatTile
│   └── ui/                     # shadcn/ui primitives & PasswordInput
├── lib/                        # Validations, formatting, booking helpers, types
├── service/                    # Server-side fetch wrappers & API service modules
├── store/                      # Zustand auth store
└── proxy.ts                    # Cookie token refresh & RBAC route guard
```

---

## Local Installation & Setup

### Prerequisites

- **Node.js** `>= 20`
- **pnpm** (`npm install -g pnpm`)
- Running instance of [`hostel-booking-backend`](https://github.com/Rokon-Khan/hostel-booking-backend.git) (local or deployed)

### 1. Clone the Repository

```bash
git clone https://github.com/Rokon-Khan/hostel-booking-frontend.git
cd hostel-booking-frontend
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Create a `.env` (or `.env.local`) file in the project root:

```env
# Local backend
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1

# Or production backend on Render
# NEXT_PUBLIC_API_BASE_URL=https://hostel-booking-backend-7jme.onrender.com/api/v1
```

### 4. Run the Development Server

```bash
pnpm dev
```

Open `http://localhost:3000` in your browser.

---

## Booking & Payment Behavior

- Students must select **Male** or **Female** during registration and can only book seats in matching hostels.
- Students cannot book another seat in the **same hostel** while they have a `PENDING`, `APPROVED`, or unexpired `PAID` booking there; they **can** still apply at other hostels.
- Clicking **Pay now** on an `APPROVED` booking redirects to Stripe Checkout; once Stripe fires the webhook, the backend automatically confirms the payment and emails the PDF invoice.

---

## Scripts

| Script                   | Purpose                          |
| ------------------------ | -------------------------------- |
| `pnpm dev`               | Start Next.js development server |
| `pnpm build`             | Build production bundle          |
| `pnpm start`             | Start production server          |
| `pnpm exec tsc --noEmit` | Run TypeScript type checking     |
