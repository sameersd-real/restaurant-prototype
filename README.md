# Restaurant Name — Full-Stack Restaurant Management & Ordering System

A complete, production-ready restaurant website, ordering platform, table reservation system, and admin dashboard.

## Tech Stack
- **Frontend:** React 18, Vite, React Router, Axios, Lucide React, Framer Motion, Centralized CSS3 Custom Properties (Light & Dark Themes)
- **Backend:** Node.js, Express, Mongoose (MongoDB), JWT, bcryptjs, Multer, Helmet, CORS, Express Rate Limit

## Folder Structure
```text
restaurant-app/
├── client/          # React + Vite customer site & admin dashboard
├── server/          # Node.js + Express REST API + Mongoose models
├── .gitignore
└── README.md
```

## Prerequisites
- Node.js 18+
- MongoDB (local instance or MongoDB Atlas connection URI)

## Setup & Installation

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` and configure:
- `PORT=5000`
- `MONGODB_URI=mongodb://localhost:27017/restaurant` (or your MongoDB Atlas URI)
- `JWT_SECRET=your_strong_random_secret`
- `CLIENT_URL=http://localhost:5173`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` for initial admin seeding

### 2. Seed Initial Data & Admin Account
```bash
cd server
npm run seed
```
This idempotently creates the initial admin account, restaurant settings (including default WhatsApp number), sample categories, and sample menu items.

### 3. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
```
Ensure `client/.env` has:
```env
VITE_API_URL=http://localhost:5000
```

## Running the Application

Start Backend:
```bash
cd server
npm run dev
```

Start Frontend:
```bash
cd client
npm run dev
```

- Customer Website: `http://localhost:5173`
- Admin Dashboard: `http://localhost:5173/admin/login`

## Production Build
```bash
cd client
npm run build
```

## WhatsApp Click-to-Chat Ordering Workflow
1. Customer logs in, adds items to cart, confirms delivery address, and clicks **Place Order**.
2. Backend validates item availability, computes prices from MongoDB (never trusting client totals), persists the order in MongoDB, and returns the created order and the restaurant's configured `whatsappNumber` from `RestaurantSettings`.
3. Frontend formats the structured order message and opens `https://wa.me/<NUMBER>?text=<ENCODED_MESSAGE>`.
4. Customer reviews and taps **Send** in WhatsApp. The order remains safely stored in MongoDB even if WhatsApp fails to open.
5. Admin can update the restaurant's WhatsApp number anytime from `/admin/settings`.

## API Overview
- `/api/auth` — Customer register/login/profile & admin login
- `/api/menu` — Public menu/categories & admin CRUD with image upload
- `/api/orders` — Order creation, customer history, WhatsApp handoff status, admin management
- `/api/reservations` — Independent table booking with capacity & overlap validation
- `/api/reviews` — Customer review submission & admin moderation
- `/api/settings` — Restaurant settings, gallery management, and WhatsApp configuration
- `/api/admin` — Dashboard statistics and customer directory
