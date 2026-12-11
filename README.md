# ABASAKESE FOOD STORE – E-Commerce Website

A modern, mobile-first, Vercel-ready e-commerce web application built for **ABASAKESE FOOD STORE**, a Ghanaian food and grocery business. Customers can browse food products priced in **Ghana Cedis (GH₵)**, manage a persistent shopping cart, and place orders directly via **WhatsApp** without creating an account. Store administrators manage inventory, categories, cloud-hosted product images, orders, and store settings from a secure Admin Dashboard.

---

## Technology Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide React icons
- **Database & ORM:** Managed MySQL + Prisma ORM (configured for Vercel serverless `rhel-openssl-3.0.x` & connection pooling)
- **Cloud Image Storage:** Cloudinary (authenticated server-side signed uploads, persistent HTTPS URLs)
- **Authentication & Security:** `bcryptjs` password hashing, HMAC-SHA256 signed HTTP-only session cookies, Zod validation, input sanitization
- **Ordering:** Transactional MySQL order creation + official `wa.me` WhatsApp ordering

---

## Key Features

### Customer Storefront (No Account Required)
- **Home Page (`/`)**: Navigation bar with search & cart badge, hero banner (*"Quality Food Products, Delivered to Your Doorstep."*), Product Categories, Featured Products, Special Offers, Best-Selling Products, Why Shop With Us, Customer Testimonials, WhatsApp contact buttons, and Footer.
- **Shop Page (`/shop`)**: Live search, dynamic category filters, sorting (*Newest*, *Popular*, *Price Low→High*, *Price High→Low*), stock badges, and pagination.
- **Product Details (`/products/[slug]`)**: Large product image, GH₵ pricing & savings, stock status, quantity selector, Add to Cart, quick Order Now, and related products.
- **Persistent Shopping Cart (`/cart` & Slide-Over Drawer)**: Add, increment/decrement (capped at stock), remove items, persisted in `localStorage`.
- **Checkout & WhatsApp Ordering (`/checkout`)**:
  - Fulfilment options: **Home Delivery** or **Store Pickup** (free).
  - Ghana phone validation (`+233`), address/city validation for delivery, optional delivery instructions.
  - Saves the order in MySQL first (`PENDING` status, atomic stock decrement), then opens WhatsApp (`https://wa.me/...`) in a new tab with the exact formatted order message.

### Secure Admin Dashboard (`/admin`)
- **Admin Login (`/admin/login`)**: Server-protected routes via signed HTTP-only cookies and `bcrypt`-hashed passwords.
- **Overview (`/admin`)**: Total sales (GH₵), total orders, pending orders, total products, recent orders, and low-stock alerts.
- **Product Management (`/admin/products`)**: Add, edit, delete products; upload images directly to **Cloudinary**; update GH₵ prices & stock; assign categories; toggle Featured / Best Seller / Special Offer / Active.
- **Category Management (`/admin/categories`)**: Add, edit, reorder, and delete categories.
- **Order Management (`/admin/orders`)**: View orders & line items, filter by status, update across all 7 statuses (`Pending`, `Confirmed`, `Processing`, `Ready for Pickup`, `Out for Delivery`, `Delivered`, `Cancelled` — cancelling restores stock), and one-click **Contact on WhatsApp**.
- **Store Settings (`/admin/settings`)**: Configure store name, WhatsApp business number, phone number, email, address, delivery fee, free delivery threshold, delivery info, and opening hours.

---

## 1. Local Development Setup

### Prerequisites
- Node.js 20+
- MySQL 8.0+ (local or managed cloud MySQL)

### Steps
1. Copy `.env.example` to `.env` and fill in your `DATABASE_URL`, `AUTH_SECRET`, and (optionally) Cloudinary & WhatsApp values.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Push the Prisma schema to MySQL and seed initial data:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   - Storefront: `http://localhost:3000`
   - Admin Dashboard: `http://localhost:3000/admin/login`
   - Health Check: `http://localhost:3000/api/health`

> **Windows PowerShell tip:** If PowerShell blocks `npm.ps1`, use `npm.cmd` and `npx.cmd` instead.

---

## 2. Environment Variables Reference

All secrets live strictly in server-side environment variables and are **never** exposed to frontend code (only `NEXT_PUBLIC_APP_URL` is public).

| Variable | Required | Environments | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | Production, Preview, Dev | Managed MySQL connection string with SSL & pooling parameters |
| `AUTH_SECRET` | Yes | Production, Preview, Dev | Random 32+ character secret for signing admin session cookies (`openssl rand -base64 32`) |
| `CLOUDINARY_CLOUD_NAME` | Yes (Prod) | Production, Preview | Your Cloudinary Cloud Name |
| `CLOUDINARY_API_KEY` | Yes (Prod) | Production, Preview | Your Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Yes (Prod) | Production, Preview | Your Cloudinary API Secret (server-only) |
| `CLOUDINARY_UPLOAD_FOLDER` | Optional | Production, Preview | Cloudinary folder (defaults to `abasakese-food-store/products`) |
| `STORE_WHATSAPP_NUMBER` | Recommended | Production, Preview | Store WhatsApp number in international digits without `+` (e.g. `233241234567`). Also editable in Admin → Store Settings |
| `ADMIN_NAME` | Seed only | Local / One-time seed | Initial admin display name for `npm run db:seed` |
| `ADMIN_EMAIL` | Seed only | Local / One-time seed | Initial admin login email for `npm run db:seed` |
| `ADMIN_PASSWORD` | Seed only | Local / One-time seed | Strong initial admin password for `npm run db:seed` |
| `NEXT_PUBLIC_APP_URL` | Recommended | Production, Preview | Your live URL (e.g. `https://abasakese-food-store.vercel.app`) |

---

## 3. Cloud Services Setup (Before Deploying to Vercel)

### A. Managed External MySQL Database
Do **not** use a local MySQL database or SQLite in production. Provision a managed MySQL 8 database from any of these Vercel-compatible providers:
- **Aiven for MySQL** (free tier available, SSL enabled)
- **TiDB Cloud** (MySQL-compatible serverless with built-in pooling)
- **Railway MySQL**
- **PlanetScale** / **DigitalOcean Managed MySQL**

Format your `DATABASE_URL` with SSL and serverless connection pooling limits so Vercel functions never exhaust MySQL connections:
```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/abasakese_food_store?sslaccept=strict&connection_limit=5&pool_timeout=20"
```

### B. Cloudinary (Persistent Cloud Image Storage)
Vercel serverless functions have a read-only/ephemeral filesystem, so production product uploads use **Cloudinary**:
1. Create a free account at [cloudinary.com](https://cloudinary.com/).
2. Open **Dashboard → Settings → API Keys**.
3. Copy **Cloud Name**, **API Key**, and **API Secret**.
4. Add them to your Vercel Environment Variables (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
5. In production, `POST /api/admin/upload` validates file type/size/magic-bytes server-side and uploads directly to Cloudinary, storing permanent `https://res.cloudinary.com/...` URLs in MySQL.

---

## 4. Deploying to Vercel via GitHub Integration

### Step 1: Push Project to GitHub
```bash
git init
git add .
git commit -m "Initial commit: ABASAKESE FOOD STORE e-commerce app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/abasakese-food-store.git
git push -u origin main
```
*(Double-check that `.env` is ignored by `.gitignore` and never committed.)*

### Step 2: Import Repository in Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Select your `abasakese-food-store` repository and click **Import**.
3. Vercel automatically detects **Next.js** and reads `vercel.json` (`buildCommand: "npm run build"`, which runs `prisma generate && next build`).

### Step 3: Configure Production & Preview Environment Variables
In the Vercel project setup (or **Project Settings → Environment Variables**), add all required variables from Section 2 and check **both `Production` and `Preview`**:
- `DATABASE_URL` (use your managed MySQL URL; optionally use a separate staging database for `Preview`)
- `AUTH_SECRET` (generate a strong random secret)
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_UPLOAD_FOLDER` = `abasakese-food-store/products`
- `STORE_WHATSAPP_NUMBER` = your real WhatsApp number (e.g. `23324XXXXXXX`)
- `NEXT_PUBLIC_APP_URL` = your Vercel production domain

Click **Deploy**.

### Step 4: Push Database Schema & Seed Production MySQL
From your local machine (pointing `DATABASE_URL` temporarily to your managed production MySQL URL, or via a CI step):
```bash
# Push schema tables to your managed MySQL database
npx prisma db push

# Seed the initial admin account, categories, sample products, and store settings
npm run db:seed
```

### Step 5: Post-Deployment Verification Checklist
1. Visit `https://your-domain.vercel.app/api/health` and confirm:
   - `"status": "ok"`
   - `"databaseConnected": true`
   - `"cloudinaryConfigured": true`
   - `"whatsappConfigured": true`
   - `"authSecretConfigured": true`
2. Open `/admin/login` and sign in with your seeded admin credentials.
3. Go to **Admin → Store Settings** and verify your store WhatsApp number, phone, address, and delivery fee.
4. Go to **Admin → Products**, upload a product image, and verify the saved image URL starts with `https://res.cloudinary.com/...`.
5. Open the storefront (`/` and `/shop`), add items to the cart, complete `/checkout`, verify the order appears in **Admin → Orders** as `Pending`, and confirm WhatsApp opens in a new tab with the formatted order message.

---

## 5. Production Build Verification

Before pushing to GitHub, verify TypeScript and the full Next.js production build locally:

```bash
npx tsc --noEmit
npm run build
```
