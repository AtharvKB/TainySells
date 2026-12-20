# TainySells — Gothic Jewelry, Charms & Accessories (MERN + Cloudinary)

Full-stack MERN storefront for TainySells featuring a dark glassmorphism UI, dynamic Cloudinary-backed catalog & hero carousel, visible `/cart` screenshot order workflow (`@TainySells`), JWT/bcrypt auth (`admin` & `customer`), security hardening (`helmet`, strict `cors`, `express-rate-limit`), and DPDP Act, 2023 compliance.

## Monorepo Layout
- `server/` — Node.js + Express + Mongoose API, Cloudinary upload (`POST /api/upload`), JWT auth (`POST /api/auth/login`, `POST /api/auth/register`, `DELETE /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`), and product CRUD (`/api/products`).
- `client/` — React + Vite storefront wrapped in `<ReactLenis root>`, Framer Motion scroll reveals, protected `/admin` studio, `/cart` screenshot order page, and DPDP Act legal pages.

## Local Development

### 1. Backend (`server`)
```powershell
cd server
Copy-Item .env.example .env
# Fill in MONGO_URI, JWT_SECRET, CLOUDINARY_*, ADMIN_EMAIL, ADMIN_PASSWORD
npm.cmd install
npm.cmd run dev
```

### 2. Frontend (`client`)
```powershell
cd client
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

## Deployment
- **Render (Backend):** Root directory `server`, Build command `npm install`, Start command `node server.js`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
- **Vercel (Frontend):** Root directory `client`, Build command `npm run build`, Output directory `dist`. Set `VITE_API_URL` (your Render backend URL).
