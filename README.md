# ROLS Frontend

A Zara-inspired React + TypeScript storefront, built to connect with the `rols-codes-backend-structure` server.

## Stack

- **React 18** + **TypeScript 5**
- **Vite** — blazing-fast dev server & build
- **React Router v6** — client-side routing
- **TanStack Query v5** — server state, caching, mutations
- **Zustand** — lightweight client state (auth, cart)
- **Axios** — HTTP client with JWT interceptors
- **CSS Modules** — scoped, zero-runtime styles
- **react-hot-toast** — toast notifications
- **Lucide React** — icons

## Project Structure

```
src/
├── api/          # All API calls (authApi, productApi, index.ts)
├── components/
│   ├── auth/     # ProtectedRoute
│   ├── cart/     # CartDrawer
│   ├── layout/   # Navbar, Footer
│   ├── product/  # ProductCard
│   └── ui/       # Button, Input
├── pages/
│   ├── admin/    # AdminPage
│   ├── HomePage
│   ├── ShopPage
│   ├── ProductPage
│   ├── AuthPage  (Login + Register)
│   ├── CheckoutPage
│   └── OrdersPage (list + detail)
├── store/        # authStore, cartStore (Zustand)
├── styles/       # global.css (CSS variables, reset)
├── types/        # All TypeScript interfaces
└── utils/        # formatPrice, formatDate, etc.
```

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (backend must run on port 3000)
npm run dev

# Build for production
npm run build
```

## Environment

The Vite dev server proxies `/api` → `http://localhost:3000`.  
Make sure the backend `.env` is configured and the server is running.

## Features

- **Home** — hero, category grid, featured products
- **Shop** — filterable/searchable grid with sidebar filters + pagination
- **Product Detail** — image gallery, add to cart, reviews
- **Cart Drawer** — slides in from the right
- **Auth** — login, register, JWT persisted in localStorage
- **Checkout** — shipping form, payment method selection, order total
- **Orders** — list + detail view
- **Admin** — products table, categories grid, orders with status updates
- **Protected Routes** — auth-guarded routes, admin-only routes
