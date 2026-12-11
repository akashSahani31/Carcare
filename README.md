# CarCare – Smart Car Repair & Service Booking System

An accessible, multilingual (English, Kannada, Hindi, Tamil, Telugu, Malayalam) car repair booking, live 7-stage repair tracking, emergency roadside assistance, customer dashboard, and admin management platform built for college hackathons.

## Technology Stack

- **Frontend:** HTML5, CSS3 (custom responsive stylesheets), JavaScript (ES6+), React.js, Vite, Lucide React
- **Backend & Database:** Supabase (PostgreSQL, Row-Level Security, Auth, Storage)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Supabase (Live Cloud Backend)
1. Create a free project on [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase Dashboard and run:
   - `supabase/schema.sql` (creates all 12 tables, double-booking trigger, RPCs, RLS policies, and `vehicle-media` storage bucket)
   - `supabase/seed.sql` (populates the 11 services, 4 service centres, and 4 mechanics)
3. Copy `.env.example` to `.env` and add your project's URL and Anon Key:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

> **Note:** If `.env` is not yet configured, CarCare automatically runs in **Hackathon Demo Mode** using local browser persistence (`customer@carcare.in` / `customer123` and `admin@carcare.in` / `admin123`) so every workflow can be tested immediately.

### 3. Run Development Server
```bash
npm run dev
```

### 4. Production Build
```bash
npm run build
```
