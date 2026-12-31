# EcoCollect (Smart Waste Platform)

A full-stack smart waste management and recycling platform with role-based workflows for **Customers**, **Operators**, and **Admins**.

## Live Links

- **Live Frontend (Primary):** https://smart-waste-platform-sigma.vercel.app/
- **Live Frontend (Previously Verified):** https://smart-waste-platform-zg2h.vercel.app
- **Live Backend / API Health:** `http://localhost:5000/api/health` (update if deployed to a public backend host)
- **Repository:** https://github.com/mehedijoy-dev/smart-waste-platform

## Key Features

- **Public Showcase:** Landing page with hero CTAs, database-backed waste categories, service overview, how-it-works & recycling awareness sections, `/services`, `/waste-categories` (with modal & per-kg pricing), `/about`, `/privacy`, `/terms`, and custom 404.
- **Authentication & RBAC:** Registration, login/logout, Better Auth & Google sign-in, protected routes (`/dashboard`, `/operator`, `/admin`), and role-based access control.
- **Customer Flow:** Pickup requests (category, weight, photo, address, area, date, slot, fee review), searchable/filterable/sortable request history, timeline, cancellation rules, overview cards, and payments view.
- **Admin Console:** Analytics dashboard (`/api/admin/analytics`), CRUD + search + pagination for categories and areas, operator management (create, deactivate, details), and request approval/rejection/assignment/reassignment.
- **Operator Workspace:** Assigned pickup queues, schedule & collection logging, automatic final fee calculation, and recycling logs with strict ownership checks.
- **Payments & Recycling:** Stripe checkout/webhook integration (and payment status tracking), validation that `recyclable + non-recyclable = collected` before `Completed`, and recycling summaries.
- **Waste Assistant Chatbot:** Powered by Gemini (`gemini-flash-latest` with fallback models) to answer category, recycling, and pickup queries while declining off-topic requests.

## Demo Credentials

Matched with your server seed configuration:

- **Admin:** `admin@ecocollect.demo` / `Admin@12345`
- **Operator:** `operator@ecocollect.demo` / `Operator@12345`
- **Customer:** `customer@ecocollect.demo` / `Customer@12345`

## Environment Variables (Keys Only — Do Not Commit Secrets)

- **Server (`server/.env`):**
  - `PORT`, `SERVER_URL`, `CLIENT_URL`, `BETTER_AUTH_URL`
  - `MONGODB_URI`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
  - `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
  - `DEMO_OPERATOR_EMAIL`, `DEMO_OPERATOR_PASSWORD`, `DEMO_CUSTOMER_EMAIL`, `DEMO_CUSTOMER_PASSWORD`
  - `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`
- **Client (`client/.env.local` / Vercel):**
  - `NEXT_PUBLIC_API_URL`
  - `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
  - `MONGODB_URI`
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

## Local Setup

```bash
# Server
cd server
npm install
npx tsc --noEmit
npm run build

# Client
cd ../client
npm install
npx tsc --noEmit
npm run lint
npm run build
```
