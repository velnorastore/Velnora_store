# VELNORA

A complete luxury fashion e-commerce platform with storefront, admin dashboard, Firebase backend, and UPI/COD payments.

## Run & Operate

- `pnpm --filter @workspace/velnora run dev` — run the VELNORA storefront (port 23559)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS
- Routing: Wouter
- Backend/DB: Firebase (Auth, Firestore, Storage)
- Fonts: Cormorant Garamond (headings) + Inter (body)
- Build: Vite

## Where things live

- `artifacts/velnora/src/` — main storefront app
- `artifacts/velnora/src/pages/` — all pages (Home, Shop, Product, Cart, Checkout)
- `artifacts/velnora/src/pages/admin/` — admin dashboard pages
- `artifacts/velnora/src/components/` — shared components (Navbar, Footer, ProductCard, AdminButton, etc.)
- `artifacts/velnora/src/contexts/` — AuthContext (Firebase Auth) + CartContext (localStorage)
- `artifacts/velnora/src/hooks/` — useProducts, useOrders, useSettings (Firestore real-time)
- `artifacts/velnora/src/lib/firebase.ts` — Firebase initialization
- `artifacts/velnora/src/types/index.ts` — TypeScript types (Product, Order, SiteSettings)

## Architecture decisions

- Firebase Firestore for all data (products, orders, settings, admins)
- Firebase Storage for product images and UPI QR codes
- Firebase Auth for admin authentication — admin privilege checked via `admins/{uid}` Firestore doc
- Cart persisted in localStorage, synced via CartContext
- No payment gateway — UPI deep link + UTR entry; COD option
- Admin identified by existence of doc in `admins` collection (no hardcoded credentials)

## Product

- Luxury homepage with hero slideshow, category grid, featured/new/best-seller sections, brand story, testimonials, newsletter
- Shop page with full filter/sort (category, size, color, price, search)
- Product detail with image gallery, size/color selectors, quantity, add-to-cart, buy now
- Cart with live quantity editing and persistence
- Checkout with delivery form, UPI QR code + copy/deep-link, UTR entry, COD option
- Floating admin button (bottom-left) on all pages
- Admin dashboard: stats overview, recent orders table
- Admin products: full CRUD with Firebase Storage image uploads
- Admin orders: view, verify payments, update shipping status
- Admin settings: UPI ID, QR code upload, hero content, contact details, footer

## Firebase Setup Required

To make the admin login work, you need to:
1. In Firebase Console → Authentication → Sign-in method, enable Email/Password
2. Create an admin user account in Authentication
3. In Firestore, create a document at `admins/{uid}` (the uid of the admin user you created)
4. Set up Firestore Security Rules to protect write access

## User preferences

- No payment gateways (Stripe/PayU/Razorpay) — UPI and COD only
- Luxury, premium, minimalist aesthetic
- Mobile-first, fully responsive

## Gotchas

- Firebase env vars are prefixed with `VITE_` to be accessible on the frontend
- Admin auth: user must exist in Firebase Auth AND have a doc in the `admins/{uid}` Firestore collection
- After adding new products in admin panel, they appear in real-time (Firestore onSnapshot)
- Firebase Storage rules must allow writes for image uploads to work

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
