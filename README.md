# Electronic Hub

Full-stack e-commerce web application for electronic components (Raspberry Pi, Arduino, ESP32, sensors, displays, motor drivers, and relays), built with **React + Vite** (`client/`) and **Node.js + Express + MongoDB** (`server/`).

**Founded:** 2021 · **Location:** Sector 62, Electronic City, Noida - 201309, UP · **Support:** +91 80819 78951 / info@electronichub.com  
**Author:** Satyam Shukla

## Features
- Electronic components catalog with INR pricing, discounts, stock status, and key–value technical specifications
- Search, category filtering, sorting, and product detail pages
- User authentication, profile, saved delivery addresses, shopping cart (max 5/item), and order tracking
- Online payment checkout with dynamic scannable UPI QR code (`8081978951@ybl`) + Cash on Delivery
- Admin panel (`/admin/login`) for managing products (add/edit/delete), categories, orders, and complaints
- Single-port production serving: Express serves both `/api/*` and the built `client/dist` frontend (works cleanly with a single `ngrok http 5000` tunnel)

## Quick Start

### 1. Backend & Database
```bash
cd server
npm install
# Copy .env.example to .env and configure MONGO_URI & JWT_SECRET
node script/seedElectronics.js
npm run dev
```

### 2. Frontend Build (for single-link serving on port 5000)
```bash
cd client
npm install
npm run build
```

Then open **http://localhost:5000** (or **http://localhost:5173** when running `npm run dev` in `client/` with Vite API proxy).

### 3. Share via ngrok (Single Link)
```bash
ngrok http 5000
```

## Admin Credentials (Seeded)
- **URL:** `/admin/login`
- **Email:** `admin@gmail.com`
- **Password:** `admin1234`
